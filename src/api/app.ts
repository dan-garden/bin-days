import { type Context, Hono } from 'hono';
import { cors } from 'hono/cors';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { itemResult, searchItems } from '../content/item-search.js';
import { normaliseState } from '../core/address.js';
import { secondsUntilMidnight, today } from '../core/date.js';
import { BinDaysError, type BinDaysErrorCode } from '../core/errors.js';
import { binsOf } from '../councils/bins.js';
import { binStats } from '../councils/stats.js';
import type { BinDaysService } from '../service.js';
import { toCalendar } from './calendar.js';
import { addMcpRoutes } from './mcp.js';
import {
  AddressesQuery,
  AddressId,
  CalendarQuery,
  CollectionsQuery,
  DOCS_HTML,
  ItemsQuery,
  openApiDocument,
} from './openapi.js';
import { PrintQuery, printCalendarHtml, printErrorHtml, printRange } from './print.js';

const STATUS: Record<BinDaysErrorCode, ContentfulStatusCode> = {
  INVALID_INPUT: 400,
  ADDRESS_NOT_FOUND: 404,
  COUNCIL_NOT_SUPPORTED: 422,
  UPSTREAM_ERROR: 502,
  PARSE_ERROR: 502,
};

/** What went wrong with the query, as one error. */
const badQuery = (error: { issues: Array<{ message: string }> }) =>
  new BinDaysError('INVALID_INPUT', error.issues.map((i) => i.message).join('; '));

/**
 * The answer only changes when the day does, so a CDN in front (e.g. Vercel's) keeps it
 * until the council's midnight. Browsers check back sooner.
 */
function untilMidnight(timezone: string): string {
  const seconds = secondsUntilMidnight(timezone);
  return `public, max-age=${Math.min(seconds, 1800)}, s-maxage=${seconds}`;
}

export interface AppOptions {
  /** The site's public address, linked from calendar events. Defaults to the request's. */
  siteUrl?: string | undefined;
}

export function createApp(service: BinDaysService, options: AppOptions = {}): Hono {
  const app = new Hono();

  // Any site may use the API, except the address suggester, which is only for our own pages.
  const anyOrigin = cors();
  app.use('/v1/*', (c, next) => (c.req.path === '/v1/addresses' ? next() : anyOrigin(c, next)));

  /**
   * Whether a request comes from our own pages in a browser: same-origin by the browser's own
   * `Sec-Fetch-Site`, and from our site by its Origin or Referer. Scripts can fake headers, so this
   * keeps casual use out; the suggester's limits in the service are what protect its budget.
   */
  const ownPage = (c: Context) => {
    const site = new URL(options.siteUrl ?? c.req.url).host;
    const hostOf = (header?: string) => {
      try {
        return header ? new URL(header).host : undefined;
      } catch {
        return undefined;
      }
    };
    return (
      c.req.header('sec-fetch-site') === 'same-origin' &&
      [c.req.header('origin'), c.req.header('referer')].some((header) => hostOf(header) === site)
    );
  };
  /** Who's asking, for per-person limits: Vercel puts the client's address in these headers. */
  const caller = (c: Context) =>
    c.req.header('x-real-ip') ??
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown';
  /** A picked suggestion's id, honoured only from our own pages: placing one spends a credit. */
  const pickedId = (c: Context) => {
    const id = AddressId.safeParse(c.req.query('addressId'));
    return id.success && ownPage(c) ? { addressId: id.data, caller: caller(c) } : {};
  };
  // API responses are for programs to fetch, not for search results.
  app.use('/v1/*', async (c, next) => {
    await next();
    c.header('x-robots-tag', 'noindex');
  });

  app.get('/health', async (c) => c.json({ ok: true, cache: await service.cacheStatus() }));

  app.get('/openapi.json', cors(), (c) => c.json(openApiDocument()));
  app.get('/docs', (c) => c.html(DOCS_HTML));

  /**
   * GET /v1/collections?address=833 Southport Nerang Rd Nerang&from=2026-11-10&to=2026-11-30
   * GET /v1/collections?address=...&date=2026-11-13
   */
  app.get('/v1/collections', async (c) => {
    const parsed = CollectionsQuery.safeParse(c.req.query());
    if (!parsed.success) throw badQuery(parsed.error);
    const { address, date, from, to, council } = parsed.data;
    const result = await service.lookup({
      address,
      ...pickedId(c),
      ...(date ? { date } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
      ...(council ? { council } : {}),
    });
    c.header('cache-control', untilMidnight(result.timezone));
    return c.json(result);
  });

  /**
   * GET /v1/calendar.ics?address=833 Southport Nerang Rd Nerang&reminder=18
   * The next year of collection days as a calendar feed to subscribe to.
   */
  app.get('/v1/calendar.ics', async (c) => {
    const parsed = CalendarQuery.safeParse(c.req.query());
    if (!parsed.success) throw badQuery(parsed.error);
    const { address, council, reminder } = parsed.data;
    const result = await service.lookup({
      address,
      ...pickedId(c),
      days: 365,
      ...(council ? { council } : {}),
    });
    c.header('cache-control', untilMidnight(result.timezone));
    c.header('content-disposition', 'inline; filename="bin-days.ics"');
    return c.body(
      toCalendar(result, {
        origin: options.siteUrl ?? new URL(c.req.url).origin,
        reminderHour: reminder,
      }),
      200,
      { 'content-type': 'text/calendar; charset=utf-8' },
    );
  });

  /**
   * GET /v1/addresses?q=219 Norman St Ballar suggests real addresses while someone types, for our
   * own pages only: it spends paid credits. Kept private to each browser: the provider's terms
   * don't allow serving one answer to many people.
   */
  app.get('/v1/addresses', async (c) => {
    c.header('x-robots-tag', 'noindex');
    if (!ownPage(c)) return c.json({ error: { code: 'FORBIDDEN', message: 'Not available' } }, 403);
    const parsed = AddressesQuery.safeParse(c.req.query());
    if (!parsed.success) throw badQuery(parsed.error);
    c.header('cache-control', 'private, max-age=300');
    return c.json({ suggestions: await service.suggestAddresses(parsed.data.q, caller(c)) });
  });

  /**
   * GET /print?address=…&months=12&layout=months&ink=colour: a printable bin calendar for the
   * address (src/api/print.ts), for the fridge or to save as a PDF. Never indexed: it's an address.
   */
  app.get('/print', async (c) => {
    c.header('x-robots-tag', 'noindex');
    const parsed = PrintQuery.safeParse(c.req.query());
    if (!parsed.success)
      return c.html(printErrorHtml(parsed.error.issues.map((i) => i.message).join('; ')), 400);
    const chosen = parsed.data;
    // The month to start from defaults to this one; Sydney's date is close enough for that.
    const range = printRange(chosen, today('Australia/Sydney'));
    try {
      const result = await service.lookup({ address: chosen.address, ...range });
      c.header('cache-control', untilMidnight(result.timezone));
      return c.html(
        printCalendarHtml(result, chosen, range, options.siteUrl ?? new URL(c.req.url).origin),
      );
    } catch (error) {
      if (error instanceof BinDaysError)
        return c.html(printErrorHtml(error.message), STATUS[error.code]);
      throw error;
    }
  });

  /** GET /v1/items?q=pizza+box&council=qld/gold-coast: which bin household items go in. */
  app.get('/v1/items', (c) => {
    const parsed = ItemsQuery.safeParse(c.req.query());
    if (!parsed.success) throw badQuery(parsed.error);
    const { q = '', council, limit } = parsed.data;
    if (council && !service.registry.get(council))
      throw new BinDaysError('INVALID_INPUT', `No supported council "${council}"`);
    const origin = options.siteUrl ?? new URL(c.req.url).origin;
    const bins = council ? binsOf(council) : undefined;
    c.header('cache-control', 'public, max-age=3600, s-maxage=86400');
    return c.json({ items: searchItems(q, limit).map((item) => itemResult(item, origin, bins)) });
  });

  /** GET /v1/councils?state=QLD lists supported councils. */
  app.get('/v1/councils', (c) => {
    const state = normaliseState(c.req.query('state'));
    return c.json({ councils: service.registry.list(state ? { state } : {}) });
  });

  /** GET /v1/stats: how often the supported councils collect each bin, by bin and by state. */
  app.get('/v1/stats', (c) => {
    c.header('cache-control', 'public, max-age=3600, s-maxage=86400');
    return c.json(binStats(service.registry.list()));
  });

  addMcpRoutes(app, service, options.siteUrl);

  /** GET /v1/coverage is a GeoJSON map of the areas the supported councils cover. */
  app.get('/v1/coverage', async (c) => {
    const coverage = await service.coverage();
    // A CDN can keep this for a day (a deploy clears it). Browsers check hourly, so a newly
    // added council shows up on the map without waiting a day.
    c.header('cache-control', 'public, max-age=3600, s-maxage=86400');
    return c.json(coverage);
  });

  app.onError((error, c) => {
    if (error instanceof BinDaysError) {
      return c.json(
        { error: { code: error.code, message: error.message, ...(error.details ?? {}) } },
        STATUS[error.code],
      );
    }
    console.error(error);
    return c.json({ error: { code: 'INTERNAL', message: 'Something went wrong' } }, 500);
  });

  return app;
}
