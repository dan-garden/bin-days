import { formatStreetLine, parseAustralianAddress } from './core/address.js';
import { type Cache, MemoryCache, memoize } from './core/cache.js';
import { addDays, compareDates, daysBetween, today, type Weekday, weekday } from './core/date.js';
import { addressNotFound, BinDaysError, councilNotSupported, invalidInput } from './core/errors.js';
import { type CouncilHolidays, type DayHoliday, dayHoliday, movedTo } from './core/holidays.js';
import { createHttpClient, type HttpClient } from './core/http.js';
import { createLimiter } from './core/limit.js';
import { collectionsInRange, intervalDays, nextCollection } from './core/schedule.js';
import type {
  AddressParts,
  AustralianState,
  BinService,
  BinType,
  CollectionEvent,
  Confidence,
  CouncilSchedule,
  LocalDate,
  ResolvedAddress,
} from './core/types.js';
import { COUNCIL_HOLIDAYS } from './councils/holidays.js';
import { createDefaultRegistry } from './councils/index.js';
import type { CouncilRegistry } from './councils/registry.js';
import type { CouncilAdapter, CouncilInfo } from './councils/types.js';
import { createAbsLgaResolver } from './geo/abs-lga.js';
import { createNominatimGeocoder } from './geo/nominatim.js';
import type {
  AddressSuggester,
  AddressSuggestion,
  GeocodeHints,
  GeocodeResult,
  Geocoder,
  LgaBoundary,
  LgaResolver,
} from './geo/types.js';

export interface LookupRequest {
  address: string;
  /** A single day. Shorthand for `from = to = date`. */
  date?: LocalDate;
  /** Start of range (inclusive). Defaults to today in the council's timezone. */
  from?: LocalDate;
  /** End of range (inclusive). Defaults to `days` from `from`. */
  to?: LocalDate;
  /** How many days the range covers when `to` isn't given. Defaults to 14 (two weeks). */
  days?: number;
  /** Skip geocoding and use this council id directly, e.g. `qld/gold-coast`. */
  council?: string;
  /** The id of an address suggestion that was picked, to place it exactly instead of geocoding. */
  addressId?: string;
  /** Who's asking (their IP address), for the per-person limit on placing picked addresses. */
  caller?: string;
}

export interface ServiceSummary {
  type: BinType;
  name: string;
  colour?: string;
  frequency: 'weekly' | 'fortnightly' | 'irregular' | `every ${number} days`;
  everyDays?: number;
  /** Next collection on or after today. */
  next?: LocalDate;
  optional?: boolean;
  notes?: string;
}

export interface CollectionDay {
  date: LocalDate;
  weekday: Weekday;
  bins: Array<{ type: BinType; name: string; colour?: string; confidence: Confidence }>;
  /**
   * A public holiday on this day, or earlier in its week, that may move the estimated bins.
   * Only on days with an estimated or moved bin: other dates the council publishes already allow for holidays.
   */
  holiday?: DayHoliday;
}

/** The stable response contract, the same for every council. */
export interface BinDaysResult {
  address: {
    input: string;
    matched: string;
    /** What the geocoder resolved the input to, useful for spotting a wrong match. */
    geocoded?: string;
    parts: AddressParts;
    latitude?: number;
    longitude?: number;
    lga?: { code: string; name: string };
  };
  council: CouncilInfo;
  timezone: string;
  today: LocalDate;
  range: { from: LocalDate; to: LocalDate };
  services: ServiceSummary[];
  /** Only days with at least one collection, in date order. */
  days: CollectionDay[];
  /** The next collection day on or after today (which may be outside `range`). */
  next: CollectionDay | null;
  source?: string;
}

/** Where the supported councils are, as a GeoJSON `FeatureCollection`. */
export interface Coverage {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: { council: string; name: string; state: AustralianState };
    geometry: LgaBoundary['geometry'];
  }>;
}

export interface BinDaysServiceOptions {
  registry?: CouncilRegistry;
  http?: HttpClient;
  cache?: Cache;
  geocoder?: Geocoder;
  /** Suggests addresses as people type; without one, there are no suggestions. */
  suggester?: AddressSuggester;
  lgaResolver?: LgaResolver;
  /** Max days per request. Default 366. */
  maxRangeDays?: number;
  now?: () => Date;
}

const DAY = 24 * 3_600_000;

/**
 * Limits on the address suggester, which spends paid credits (Geoscape's free plan: 5,000 a
 * month; 0.1 a suggestion, 1 a placed address). Each person gets a fair share, and the whole
 * site stays within budget whatever anyone sends: 1,000 suggestions and 60 placings a day is
 * 160 credits, under 5,000 in a 31-day month. Past a limit, there are no suggestions and picked
 * addresses are geocoded from their text instead.
 */
const SUGGESTER_LIMITS = {
  suggest: { perCaller: [60, 600_000], perDay: 1_000 },
  place: { perCaller: [20, 3_600_000], perDay: 60 },
} as const;
const TTL = {
  geocode: 30 * DAY,
  lga: 90 * DAY,
  /** How long a schedule is kept as a fallback, for when the council's site is down. */
  scheduleFallback: 7 * DAY,
};

export class BinDaysService {
  readonly registry: CouncilRegistry;
  readonly #http: HttpClient;
  readonly #cache: Cache;
  readonly #cached: ReturnType<typeof memoize>;
  readonly #geocoder: Geocoder;
  readonly #suggester: AddressSuggester | undefined;
  readonly #allow: ReturnType<typeof createLimiter>;
  readonly #lga: LgaResolver;
  readonly #maxRangeDays: number;
  readonly #now: () => Date;

  constructor(options: BinDaysServiceOptions = {}) {
    this.registry = options.registry ?? createDefaultRegistry();
    this.#http = options.http ?? createHttpClient();
    this.#cache = options.cache ?? new MemoryCache();
    this.#cached = memoize(this.#cache);
    this.#geocoder = options.geocoder ?? createNominatimGeocoder(this.#http);
    this.#suggester = options.suggester;
    this.#allow = createLimiter(this.#cache, () => this.#now().getTime());
    this.#lga = options.lgaResolver ?? createAbsLgaResolver(this.#http);
    this.#maxRangeDays = options.maxRangeDays ?? 366;
    this.#now = options.now ?? (() => new Date());
  }

  /** Address in, consistently-shaped bin schedule out. */
  async lookup(request: LookupRequest): Promise<BinDaysResult> {
    const { adapter, address } = await this.resolve(
      request.address,
      request.council,
      request.addressId,
      request.caller,
    );

    const todayLocal = today(adapter.timezone, this.#now());
    const from = request.date ?? request.from ?? todayLocal;
    const to = request.date ?? request.to ?? addDays(from, (request.days ?? 14) - 1);
    if (compareDates(from, to) > 0) throw invalidInput('`from` must be on or before `to`');
    if (daysBetween(from, to) + 1 > this.#maxRangeDays) {
      throw invalidInput(`Date range is limited to ${this.#maxRangeDays} days`);
    }

    const schedule = await this.getSchedule(adapter, address, todayLocal);
    const events = collectionsInRange(schedule.services, from, to);
    const { getSchedule: _, ...council } = adapter;

    return {
      address: {
        input: address.input,
        matched: schedule.matchedAddress,
        ...(address.formatted ? { geocoded: address.formatted } : {}),
        parts: address.parts,
        ...(address.latitude != null ? { latitude: address.latitude } : {}),
        ...(address.longitude != null ? { longitude: address.longitude } : {}),
        ...(address.lga ? { lga: address.lga } : {}),
      },
      council,
      timezone: adapter.timezone,
      today: todayLocal,
      range: { from, to },
      services: schedule.services.map((s) => summarise(s, todayLocal)),
      days: groupByDay(events, adapter.state, COUNCIL_HOLIDAYS[adapter.id]).filter(
        (day) => compareDates(day.date, to) <= 0,
      ),
      next: nextDay(schedule.services, todayLocal, adapter.state, COUNCIL_HOLIDAYS[adapter.id]),
      ...(schedule.sourceUrl ? { source: schedule.sourceUrl } : {}),
    };
  }

  /** The area each supported council covers, for drawing a map. */
  async coverage(): Promise<Coverage> {
    const codes = this.registry.list().flatMap((c) => c.lgaCodes);
    const boundaries = await this.#cached(`coverage:${codes.join(',')}`, TTL.lga, () =>
      this.#lga.boundaries(codes),
    );
    return {
      type: 'FeatureCollection',
      features: boundaries.flatMap((b) => {
        const council = this.registry.findByLga(b.code);
        if (!council) return [];
        const { id, name, state } = council;
        return [
          { type: 'Feature', properties: { council: id, name, state }, geometry: b.geometry },
        ];
      }),
    };
  }

  /** Parse, geocode and route an address to a council adapter. */
  /** Whether the suggester may be used once more, by this caller and by the site today. */
  async #withinLimits(use: keyof typeof SUGGESTER_LIMITS, caller: string): Promise<boolean> {
    const { perCaller, perDay } = SUGGESTER_LIMITS[use];
    return (
      (await this.#allow(`${use}:${caller}`, perCaller[0], perCaller[1])) &&
      (await this.#allow(`${use}:all`, perDay, DAY))
    );
  }

  /**
   * Real addresses that start like what's been typed, in the states we cover. Empty without a
   * suggester, or if it fails (out of credits, say): the address can still be typed in full.
   */
  async suggestAddresses(query: string, caller = 'unknown'): Promise<AddressSuggestion[]> {
    if (!this.#suggester || !(await this.#withinLimits('suggest', caller))) return [];
    const states = [...new Set(this.registry.list().map((council) => council.state))];
    try {
      return await this.#suggester.suggest(query, states);
    } catch (error) {
      console.warn('Address suggestions failed:', error instanceof Error ? error.message : error);
      return [];
    }
  }

  /** Where a picked suggestion is; undefined if it can't be placed, so the address is geocoded instead. */
  async #place(addressId: string, caller = 'unknown'): Promise<GeocodeResult | undefined> {
    if (!this.#suggester || !(await this.#withinLimits('place', caller))) return undefined;
    try {
      return await this.#suggester?.place(addressId);
    } catch (error) {
      console.warn(
        'Placing a suggested address failed:',
        error instanceof Error ? error.message : error,
      );
      return undefined;
    }
  }

  async resolve(
    input: string,
    councilId?: string,
    addressId?: string,
    caller?: string,
  ): Promise<{ adapter: CouncilAdapter; address: ResolvedAddress }> {
    const text = input?.trim();
    if (!text) throw invalidInput('Please provide an address');
    if (text.length > 300) throw invalidInput('Address is too long');

    // A picked suggestion comes in its parts; anything typed is parsed.
    const placed = addressId ? await this.#place(addressId, caller) : undefined;
    const parts = placed?.parts ?? parseAustralianAddress(text);
    if (!parts.street)
      throw invalidInput('Could not find a street name in that address', { parts });
    const address: ResolvedAddress = { input: text, parts };

    if (councilId) {
      const adapter = this.registry.get(councilId);
      if (!adapter) throw councilNotSupported(`Unknown council "${councilId}"`);
      return { adapter, address };
    }

    const geo = placed ?? (await this.#geocode(parts, text));
    if (!geo) throw addressNotFound(`Could not locate "${text}"`);
    address.latitude = geo.latitude;
    address.longitude = geo.longitude;
    address.formatted = geo.formatted;
    // Fill in anything the user left out (often the suburb or state).
    if (!parts.suburb && geo.suburb) parts.suburb = geo.suburb;
    if (!parts.postcode && geo.postcode) parts.postcode = geo.postcode;
    if (!parts.state && geo.state) parts.state = geo.state;
    if (parts.state) address.state = parts.state;

    const key = `lga:${geo.latitude.toFixed(5)},${geo.longitude.toFixed(5)}`;
    const lga = await this.#cached(key, TTL.lga, () =>
      this.#lga.lookup(geo.latitude, geo.longitude).then((r) => r ?? null),
    );
    if (!lga)
      throw addressNotFound(`"${text}" does not appear to be within an Australian council area`);
    address.lga = { code: lga.code, name: lga.name };

    const adapter = this.registry.findByLga(lga.code);
    if (!adapter) {
      throw councilNotSupported(`${lga.name} (${lga.state ?? 'AU'}) is not supported yet`, {
        lga,
        supported: this.registry.list().map((c) => c.id),
      });
    }
    return { adapter, address };
  }

  async getSchedule(
    adapter: CouncilAdapter,
    address: ResolvedAddress,
    todayLocal: LocalDate,
  ): Promise<CouncilSchedule> {
    const p = address.parts;
    const key = `schedule:${adapter.id}:${[p.unit, p.houseNumber, p.street, p.suburb]
      .join('|')
      .toLowerCase()}`;
    const ctx = { http: this.#http, cache: this.#cache, today: todayLocal };

    // A property's bins are looked up at most once per day (the council's day).
    // The copy is kept for a week, though: if the council's site is down
    // tomorrow, yesterday's schedule is a far better answer than an error.
    const cached = await this.#cache.get<{ day: LocalDate; schedule: CouncilSchedule }>(key);
    if (cached?.schedule && cached.day === todayLocal) return cached.schedule;
    try {
      const schedule = await adapter.getSchedule(address, ctx);
      await this.#cache.set(key, { day: todayLocal, schedule }, TTL.scheduleFallback);
      return schedule;
    } catch (error) {
      const outage =
        error instanceof BinDaysError &&
        (error.code === 'UPSTREAM_ERROR' || error.code === 'PARSE_ERROR');
      if (outage && cached?.schedule) return cached.schedule;
      throw error;
    }
  }

  /** Which cache is in use, and whether something written to it can be read back. */
  async cacheStatus(): Promise<{ backend: string; working: boolean }> {
    const probe = String(this.#now().getTime());
    await this.#cache.set('health', probe, 60_000);
    return {
      backend: this.#cache.kind ?? 'custom',
      working: (await this.#cache.get('health')) === probe,
    };
  }

  async #geocode(parts: AddressParts, raw: string): Promise<GeocodeResult | undefined> {
    const locality = [parts.suburb, parts.state, parts.postcode].filter(Boolean).join(' ');
    const queries = [
      // Geocoders handle "2/35 Peel St" poorly, so drop the unit.
      [formatStreetLine(parts), locality].filter(Boolean).join(', '),
      raw,
      [parts.street, locality].filter(Boolean).join(', '),
      // The street isn't in that suburb as far as OSM knows (people often name
      // the next suburb over). The suburb alone still finds the right council.
      parts.suburb ? locality : '',
    ].filter(Boolean);
    for (const q of new Set(queries)) {
      const result = await this.#cached(`geo:${q.toLowerCase()}`, TTL.geocode, () =>
        this.#geocoder.geocode(`${q}, Australia`, hintsFrom(parts)).then((r) => r ?? null),
      );
      if (result) return result;
    }
    return undefined;
  }
}

function hintsFrom(parts: AddressParts): GeocodeHints {
  const hints: GeocodeHints = {};
  if (parts.houseNumber) hints.houseNumber = parts.houseNumber;
  if (parts.suburb) hints.suburb = parts.suburb;
  if (parts.postcode) hints.postcode = parts.postcode;
  if (parts.state) hints.state = parts.state;
  return hints;
}

function summarise(service: BinService, from: LocalDate): ServiceSummary {
  const everyDays = intervalDays(service.recurrence);
  const next = nextCollection(service, from);
  return {
    type: service.type,
    name: service.name,
    ...(service.colour ? { colour: service.colour } : {}),
    frequency:
      everyDays === 7
        ? 'weekly'
        : everyDays === 14
          ? 'fortnightly'
          : everyDays
            ? `every ${everyDays} days`
            : 'irregular',
    ...(everyDays ? { everyDays } : {}),
    ...(next ? { next } : {}),
    ...(service.optional ? { optional: true } : {}),
    ...(service.notes ? { notes: service.notes } : {}),
  };
}

/**
 * Collection events grouped by day, with council-announced holiday moves applied and each
 * estimated day's public holiday noted. Other dates a council publishes already allow for
 * holidays, so they're left alone.
 */
function groupByDay(
  events: CollectionEvent[],
  state?: AustralianState,
  council?: CouncilHolidays,
): CollectionDay[] {
  const days = new Map<LocalDate, CollectionDay & { moved?: boolean }>();
  const placed = events.map((event): CollectionEvent & { moved?: boolean } => {
    // A move the council announced applies to its own listed dates too: some feeds (e.g. the
    // ACT's) give the usual day even when the council's holiday notice moves it.
    const to = movedTo(event.date, council);
    return to ? { ...event, date: to, moved: true } : event;
  });
  for (const { date, moved, ...bin } of placed.sort((a, b) => compareDates(a.date, b.date))) {
    let day = days.get(date);
    if (!day) {
      day = { date, weekday: weekday(date), bins: [] };
      days.set(date, day);
    }
    if (moved) day.moved = true;
    day.bins.push(bin);
  }
  return [...days.values()].map(({ moved, ...day }) => {
    const holiday =
      moved || day.bins.some((bin) => bin.confidence === 'projected')
        ? dayHoliday(state, day.date, council, moved === true)
        : undefined;
    return holiday ? { ...day, holiday } : day;
  });
}

function nextDay(
  services: BinService[],
  from: LocalDate,
  state?: AustralianState,
  council?: CouncilHolidays,
): CollectionDay | null {
  const dates = services.map((s) => nextCollection(s, from)).filter((d) => d !== undefined);
  if (!dates.length) return null;
  const first = dates.sort(compareDates)[0]!;
  // A week on, so a collection moved a day or two by a holiday still lands in it.
  const days = groupByDay(collectionsInRange(services, first, addDays(first, 7)), state, council);
  return days.find((day) => compareDates(day.date, from) >= 0) ?? null;
}
