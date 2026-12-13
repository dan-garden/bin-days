import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/api/app.js';
import { CollectionsResponse, CoverageResponse, type openApiDocument } from '../src/api/openapi.js';
import { printRange } from '../src/api/print.js';
import { MemoryCache } from '../src/core/cache.js';
import { BinDaysError, type BinDaysErrorCode } from '../src/core/errors.js';
import { CouncilRegistry } from '../src/councils/registry.js';
import type { CouncilAdapter } from '../src/councils/types.js';
import type { AddressSuggester } from '../src/geo/types.js';
import { type BinDaysResult, BinDaysService } from '../src/service.js';
import { d, fakeHttp } from './helpers.js';

type ApiError = { error: { code: string } };

/** A fake council so these tests exercise routing and shaping only. */
const testCouncil: CouncilAdapter = {
  id: 'qld/test',
  name: 'Test Council',
  state: 'QLD',
  lgaCodes: ['99999'],
  timezone: 'Australia/Brisbane',
  getSchedule: vi.fn<CouncilAdapter['getSchedule']>(async (address) => ({
    matchedAddress: `${address.parts.houseNumber} ${address.parts.street}, TESTVILLE`,
    services: [
      {
        type: 'general',
        name: 'Rubbish',
        colour: 'red',
        recurrence: { kind: 'interval', everyDays: 7, anchor: d('2026-11-13') },
      },
      {
        type: 'recycling',
        name: 'Recycling',
        colour: 'yellow',
        recurrence: { kind: 'interval', everyDays: 14, anchor: d('2026-11-20') },
      },
    ],
  })),
};

function makeService(lgaCode = '99999', suggester?: AddressSuggester) {
  // Tue 10 Nov, midday in Brisbane. Tests move it to change the day.
  const clock = { now: new Date('2026-11-10T02:00:00Z') };
  const geocoder = {
    geocode: vi.fn(async () => ({
      latitude: -27.9,
      longitude: 153.38,
      formatted: 'Somewhere',
      suburb: 'Testville',
      state: 'QLD' as const,
    })),
  };
  const square = {
    type: 'Polygon',
    coordinates: [
      [
        [153, -28],
        [154, -28],
        [154, -27],
        [153, -28],
      ],
    ],
  };
  const lgaResolver = {
    lookup: vi.fn(async () => ({ code: lgaCode, name: 'Testshire' })),
    // One LGA we support and one we don't, like a resolver asked for too much.
    boundaries: vi.fn(async () => [
      { code: '99999', geometry: square },
      { code: '00000', geometry: square },
    ]),
  };
  const service = new BinDaysService({
    registry: new CouncilRegistry([testCouncil]),
    http: fakeHttp(),
    cache: new MemoryCache(),
    geocoder,
    lgaResolver,
    ...(suggester ? { suggester } : {}),
    now: () => clock.now,
  });
  return { service, geocoder, lgaResolver, clock };
}

describe('BinDaysService', () => {
  it('returns a consistent schedule for the default two-week window', async () => {
    const { service } = makeService();
    const result = await service.lookup({ address: '1 Test St' });

    expect(result.council.id).toBe('qld/test');
    expect(result.address.parts.suburb).toBe('Testville'); // filled in from the geocoder
    expect(result.address.lga).toEqual({ code: '99999', name: 'Testshire' });
    expect(result.today).toBe('2026-11-10');
    expect(result.range).toEqual({ from: '2026-11-10', to: '2026-11-23' });
    expect(result.days).toEqual([
      {
        date: '2026-11-13',
        weekday: 'Friday',
        bins: [{ type: 'general', name: 'Rubbish', colour: 'red', confidence: 'confirmed' }],
      },
      {
        date: '2026-11-20',
        weekday: 'Friday',
        bins: [
          { type: 'general', name: 'Rubbish', colour: 'red', confidence: 'projected' },
          { type: 'recycling', name: 'Recycling', colour: 'yellow', confidence: 'confirmed' },
        ],
      },
    ]);
    expect(result.next?.date).toBe('2026-11-13');
    expect(result.services).toEqual([
      expect.objectContaining({ type: 'general', frequency: 'weekly', next: '2026-11-13' }),
      expect.objectContaining({ type: 'recycling', frequency: 'fortnightly', next: '2026-11-20' }),
    ]);
  });

  it('answers for a single date', async () => {
    const { service } = makeService();
    const result = await service.lookup({ address: '1 Test St', date: d('2026-12-04') });
    expect(result.days).toEqual([
      expect.objectContaining({
        date: '2026-12-04',
        bins: [
          expect.objectContaining({ type: 'general' }),
          expect.objectContaining({ type: 'recycling' }),
        ],
      }),
    ]);
  });

  it('caches geocoding, boundary and schedule lookups', async () => {
    const { service, geocoder, lgaResolver } = makeService();
    vi.mocked(testCouncil.getSchedule).mockClear();
    await service.lookup({ address: '2 Cache St' });
    await service.lookup({ address: '2 Cache St' });
    expect(geocoder.geocode).toHaveBeenCalledTimes(1);
    expect(lgaResolver.lookup).toHaveBeenCalledTimes(1);
    expect(testCouncil.getSchedule).toHaveBeenCalledTimes(1);
  });

  it('looks a property up once a day, and again the next day', async () => {
    const { service, clock } = makeService();
    vi.mocked(testCouncil.getSchedule).mockClear();
    await service.lookup({ address: '3 Daily St' });
    clock.now = new Date('2026-11-10T13:00:00Z'); // 11pm the same day in Brisbane
    await service.lookup({ address: '3 Daily St' });
    expect(testCouncil.getSchedule).toHaveBeenCalledTimes(1);
    clock.now = new Date('2026-11-10T15:00:00Z'); // 1am the next day
    await service.lookup({ address: '3 Daily St' });
    expect(testCouncil.getSchedule).toHaveBeenCalledTimes(2);
  });

  it("falls back to yesterday's schedule when the council's site is down", async () => {
    const { service, clock } = makeService();
    await service.lookup({ address: '4 Outage St' });
    clock.now = new Date('2026-11-11T02:00:00Z');
    vi.mocked(testCouncil.getSchedule).mockRejectedValueOnce(
      new BinDaysError('UPSTREAM_ERROR', 'council site is down'),
    );
    const result = await service.lookup({ address: '4 Outage St' });
    expect(result.today).toBe('2026-11-11');
    expect(result.next?.date).toBe('2026-11-13');

    // An address it has never seen has nothing to fall back to, and other errors are not hidden.
    vi.mocked(testCouncil.getSchedule).mockRejectedValueOnce(
      new BinDaysError('UPSTREAM_ERROR', 'council site is down'),
    );
    await expect(service.lookup({ address: '5 Outage St' })).rejects.toMatchObject({
      code: 'UPSTREAM_ERROR',
    });
    clock.now = new Date('2026-11-12T02:00:00Z');
    vi.mocked(testCouncil.getSchedule).mockRejectedValueOnce(
      new BinDaysError('ADDRESS_NOT_FOUND', 'gone'),
    );
    await expect(service.lookup({ address: '4 Outage St' })).rejects.toMatchObject({
      code: 'ADDRESS_NOT_FOUND',
    });
  });

  it('skips geocoding when a council is given', async () => {
    const { service, geocoder } = makeService();
    await service.lookup({ address: '1 Test St Testville', council: 'qld/test' });
    expect(geocoder.geocode).not.toHaveBeenCalled();
  });

  it.each<[string, Record<string, unknown>, BinDaysErrorCode]>([
    ['empty address', { address: ' ' }, 'INVALID_INPUT'],
    [
      'backwards range',
      { address: '1 Test St', from: '2026-12-01', to: '2026-11-01' },
      'INVALID_INPUT',
    ],
    ['huge range', { address: '1 Test St', from: '2026-01-01', to: '2028-01-01' }, 'INVALID_INPUT'],
    ['unknown council id', { address: '1 Test St', council: 'nsw/nope' }, 'COUNCIL_NOT_SUPPORTED'],
  ])('rejects %s', async (_, request, code) => {
    const { service } = makeService();
    await expect(service.lookup(request as never)).rejects.toMatchObject({ code });
  });

  it('reports unsupported councils with the LGA it found', async () => {
    const { service } = makeService('17200');
    await expect(service.lookup({ address: '1 Martin Place Sydney' })).rejects.toMatchObject({
      code: 'COUNCIL_NOT_SUPPORTED',
      details: { lga: { code: '17200' } },
    });
  });
});

describe('HTTP API', () => {
  const app = createApp(makeService().service);

  it('GET /v1/collections', async () => {
    const res = await app.request(
      '/v1/collections?address=1%20Test%20St&from=2026-11-10&to=2026-11-16',
    );
    expect(res.status).toBe(200);
    // A CDN may keep the answer for whatever is left of the council's day.
    expect(res.headers.get('cache-control')).toMatch(/^public, max-age=\d+, s-maxage=\d+$/);
    const body = (await res.json()) as BinDaysResult;
    CollectionsResponse.parse(body); // strict: fails if the response and the spec drift
    expect(body.days.map((x: { date: string }) => x.date)).toEqual(['2026-11-13']);
  });

  it('GET /v1/calendar.ics gives a year of collection days to subscribe to', async () => {
    const res = await app.request('/v1/calendar.ics?address=1%20Test%20St&reminder=18');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('text/calendar; charset=utf-8');
    const lines = (await res.text()).split('\r\n');
    expect(lines.slice(0, 2)).toEqual(['BEGIN:VCALENDAR', 'VERSION:2.0']);
    // No line is longer than the format allows.
    expect(Math.max(...lines.map((line) => Buffer.byteLength(line)))).toBeLessThanOrEqual(75);
    expect(lines.filter((line) => line === 'BEGIN:VEVENT').length).toBeGreaterThan(50);
    const first = lines.slice(lines.indexOf('BEGIN:VEVENT'), lines.indexOf('END:VEVENT'));
    expect(first).toContain('DTSTART;VALUE=DATE:20261113');
    expect(first).toContain('DTEND;VALUE=DATE:20261114');
    // 6 pm the evening before is six hours before the day starts.
    expect(first).toContain('TRIGGER:-PT6H');
    expect(first.find((line) => line.startsWith('UID:'))).toMatch(/^UID:2026-11-13-[0-9a-f]{12}@/);
  });

  it('leaves the reminder out of the calendar unless asked', async () => {
    const res = await app.request('/v1/calendar.ics?address=1%20Test%20St');
    expect(await res.text()).not.toContain('VALARM');
    expect((await app.request('/v1/calendar.ics?address=1%20Test%20St&reminder=25')).status).toBe(
      400,
    );
  });

  it('answers AI assistants over MCP with the same lookups', async () => {
    const rpc = async (method: string, params?: object, notify = false) => {
      const res = await app.request('/mcp', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method,
          ...(notify ? {} : { id: 1 }),
          params,
        }),
      });
      return {
        status: res.status,
        // biome-ignore lint/suspicious/noExplicitAny: JSON-RPC replies, picked apart below.
        body: res.status === 202 ? undefined : ((await res.json()) as any),
      };
    };
    const hello = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {} });
    expect(hello.body.result.protocolVersion).toBe('2025-06-18');
    expect((await rpc('notifications/initialized', {}, true)).status).toBe(202);
    const { tools } = (await rpc('tools/list')).body.result;
    expect(tools.map((tool: { name: string }) => tool.name)).toEqual([
      'get_bin_days',
      'list_councils',
      'which_bin',
      'get_bin_statistics',
    ]);
    expect(tools[0].inputSchema.required).toEqual(['address']);
    const days = await rpc('tools/call', {
      name: 'get_bin_days',
      arguments: { address: '1 Test St', from: '2026-11-10', to: '2026-11-16' },
    });
    expect(
      days.body.result.structuredContent.days.map((day: { date: string }) => day.date),
    ).toEqual(['2026-11-13']);
    // Bad input comes back as a tool error the model can read, not a protocol failure.
    const bad = await rpc('tools/call', { name: 'get_bin_days', arguments: { address: '' } });
    expect(bad.body.result.isError).toBe(true);
    const bin = await rpc('tools/call', { name: 'which_bin', arguments: { q: 'styrofoam' } });
    expect(bin.body.result.structuredContent.items[0].slug).toBe('polystyrene');
    expect((await rpc('nope')).body.error.code).toBe(-32601);
    expect((await app.request('/mcp')).status).toBe(405);
  });

  it('GET /health reports the cache in use and that it works', async () => {
    const res = await app.request('/health');
    expect(await res.json()).toEqual({ ok: true, cache: { backend: 'memory', working: true } });
  });

  it('validates query params', async () => {
    const res = await app.request('/v1/collections?address=1%20Test%20St&date=13/11/2026');
    expect(res.status).toBe(400);
    expect(((await res.json()) as ApiError).error.code).toBe('INVALID_INPUT');
  });

  it('maps unsupported councils to 422', async () => {
    const res = await createApp(makeService('17200').service).request(
      '/v1/collections?address=1%20Martin%20Place%20Sydney',
    );
    expect(res.status).toBe(422);
  });

  it('GET /v1/councils', async () => {
    const res = await app.request('/v1/councils?state=qld');
    const body = (await res.json()) as { councils: Array<Record<string, unknown>> };
    expect(body.councils).toEqual([expect.objectContaining({ id: 'qld/test' })]);
    expect(body.councils[0]?.getSchedule).toBeUndefined();
  });

  it('GET /v1/coverage maps boundaries to councils and caches them', async () => {
    const { service, lgaResolver } = makeService();
    const coverageApp = createApp(service);
    const res = await coverageApp.request('/v1/coverage');
    const body = CoverageResponse.parse(await res.json());
    expect(body.features.map((f) => f.properties)).toEqual([
      { council: 'qld/test', name: 'Test Council', state: 'QLD' },
    ]);
    expect(lgaResolver.boundaries).toHaveBeenCalledWith(['99999']);
    await coverageApp.request('/v1/coverage');
    expect(lgaResolver.boundaries).toHaveBeenCalledTimes(1);
  });

  it('GET /openapi.json describes the endpoints', async () => {
    const doc = (await (await app.request('/openapi.json')).json()) as ReturnType<
      typeof openApiDocument
    >;
    const { parameters } = doc.paths['/v1/collections'].get;
    expect(parameters.map((p) => [p.name, p.required])).toEqual([
      ['address', true],
      ['date', false],
      ['from', false],
      ['to', false],
      ['council', false],
    ]);
    // The address suggester is for our own pages only, so it isn't published.
    expect(JSON.stringify(doc)).not.toMatch(/\/v1\/addresses|addressId/);
    expect(doc.paths['/v1/councils'].get.responses[200]).toBeDefined();
    expect(doc.paths['/v1/coverage'].get.responses[200]).toBeDefined();
  });
});

describe('CouncilRegistry', () => {
  it('refuses two councils claiming the same LGA', () => {
    expect(() => new CouncilRegistry([testCouncil, { ...testCouncil, id: 'qld/other' }])).toThrow(
      /claimed by both/,
    );
  });
});

describe('address suggestions', () => {
  const suggester = (failing = false): AddressSuggester => ({
    suggest: vi.fn(async () => {
      if (failing) throw new Error('out of credits');
      return [{ id: 'GAQLD1', label: '1 Test St, Testville QLD 4000' }];
    }),
    place: vi.fn(async () => {
      if (failing) throw new Error('out of credits');
      return {
        latitude: -27.5,
        longitude: 153.5,
        formatted: '1 Test St, Testville QLD 4000',
        state: 'QLD' as const,
        parts: {
          houseNumber: '1',
          street: 'Test Street',
          streetName: 'Test',
          streetType: 'Street',
          suburb: 'Testville',
        },
      };
    }),
  });

  /** A request as our own page makes it, in a browser. */
  const fromOurPage = {
    'sec-fetch-site': 'same-origin',
    referer: 'https://bindays.test/',
    'x-real-ip': '203.0.113.7',
  };

  it('suggests only to our own pages, privately', async () => {
    const app = createApp(makeService('99999', suggester()).service, {
      siteUrl: 'https://bindays.test',
    });
    const res = await app.request('/v1/addresses?q=1%20Test', { headers: fromOurPage });
    expect(res.headers.get('cache-control')).toBe('private, max-age=300');
    expect(res.headers.get('access-control-allow-origin')).toBeNull();
    expect(await res.json()).toEqual({
      suggestions: [{ id: 'GAQLD1', label: '1 Test St, Testville QLD 4000' }],
    });
    expect((await app.request('/v1/addresses?q=1', { headers: fromOurPage })).status).toBe(400);
    // Anyone else: a script, or another site.
    expect((await app.request('/v1/addresses?q=1%20Test')).status).toBe(403);
    const otherSite = {
      ...fromOurPage,
      'sec-fetch-site': 'cross-site',
      referer: 'https://evil.test/',
    };
    expect((await app.request('/v1/addresses?q=1%20Test', { headers: otherSite })).status).toBe(
      403,
    );
  });

  it('only places a picked address for our own pages', async () => {
    const { service, geocoder } = makeService('99999', suggester());
    const app = createApp(service, { siteUrl: 'https://bindays.test' });
    await app.request('/v1/collections?address=1%20Test%20St&addressId=GAQLD1');
    expect(geocoder.geocode).toHaveBeenCalled();
    geocoder.geocode.mockClear();
    await app.request('/v1/collections?address=2%20Test%20St&addressId=GAQLD1', {
      headers: fromOurPage,
    });
    expect(geocoder.geocode).not.toHaveBeenCalled();
  });

  it('stops suggesting past a person’s limit, so no one can spend the budget', async () => {
    const { service } = makeService('99999', suggester());
    for (let i = 0; i < 60; i++) await service.suggestAddresses('1 Test', 'someone');
    expect(await service.suggestAddresses('1 Test', 'someone')).toEqual([]);
    expect(await service.suggestAddresses('1 Test', 'someone else')).toHaveLength(1);
  });

  it('suggests nothing without a suggester, or when it fails', async () => {
    expect(await makeService().service.suggestAddresses('1 Test')).toEqual([]);
    expect(await makeService('99999', suggester(true)).service.suggestAddresses('1 Test')).toEqual(
      [],
    );
  });

  it('places a picked address instead of geocoding it, and geocodes when placing fails', async () => {
    const picked = makeService('99999', suggester());
    const result = await picked.service.lookup({
      address: '1 Test St, Testville QLD 4000',
      addressId: 'GAQLD1',
    });
    expect(result.address.latitude).toBe(-27.5);
    expect(picked.geocoder.geocode).not.toHaveBeenCalled();
    const failing = makeService('99999', suggester(true));
    await failing.service.lookup({ address: '1 Test St, Testville QLD 4000', addressId: 'GAQLD1' });
    expect(failing.geocoder.geocode).toHaveBeenCalled();
  });
});

describe('printable calendar', () => {
  it('covers whole months, across a year end', () => {
    expect(printRange({ months: 12, start: '2026-12' }, '2026-11-10')).toEqual({
      from: '2026-12-01',
      to: '2027-11-30',
    });
    expect(printRange({ months: 1, start: undefined }, '2028-02-14')).toEqual({
      from: '2028-02-01',
      to: '2028-02-29',
    });
  });

  it('prints a month with each bin day marked, kept out of search', async () => {
    const app = createApp(makeService().service);
    const res = await app.request('/print?address=1%20Test%20St&months=1&start=2026-11');
    expect(res.status).toBe(200);
    expect(res.headers.get('x-robots-tag')).toBe('noindex');
    const html = await res.text();
    expect(html).toContain('<h2>November 2026</h2>');
    // Rubbish every Friday: the 13th is marked with its letter, the Thursday before isn't.
    expect(html).toMatch(
      /<td class="on"><b>13<\/b><i class="bin[^"]*" style="--lid:#e03131">G<\/i>/,
    );
    expect(html).toContain('<td><b>12</b></td>');
    expect(html).toContain('<option value="1" selected>1 month</option>');
  });

  it('prints a list instead, in ink-saver style, with a title', async () => {
    const app = createApp(makeService().service);
    const html = await (
      await app.request(
        '/print?address=1%20Test%20St&months=3&layout=list&ink=saver&title=The%20Smiths',
      )
    ).text();
    expect(html).toContain('<ol class="list">');
    expect(html).toContain('class="ink-saver"');
    expect(html).toContain('<h1>The Smiths</h1>');
  });

  it('explains what went wrong rather than printing nothing', async () => {
    const app = createApp(makeService().service);
    const bad = await app.request('/print?address=1%20Test%20St&months=5');
    expect(bad.status).toBe(400);
    expect(await bad.text()).toContain('months must be 1, 3, 6 or 12');
  });
});

describe('public holidays in a lookup', () => {
  it("flags estimated collections on a holiday in the council's state", async () => {
    const { service } = makeService();
    const result = await service.lookup({
      address: '1 Test St',
      from: d('2026-12-21'),
      to: d('2027-01-03'),
    });
    const on = (date: string) => result.days.find((day) => day.date === date);
    expect(on('2026-12-25')?.holiday).toEqual({
      name: 'Christmas Day',
      date: '2026-12-25',
      status: 'check',
    });
    expect(on('2027-01-01')?.holiday).toEqual({
      name: "New Year's Day",
      date: '2027-01-01',
      status: 'check',
    });
    // An ordinary week stays as it was.
    const later = await service.lookup({ address: '1 Test St', date: d('2027-01-08') });
    expect(later.days[0]?.holiday).toBeUndefined();
  });

  it('notes the holiday in the calendar feed', async () => {
    const app = createApp(makeService().service);
    const ics = await (await app.request('/v1/calendar.ics?address=1%20Test%20St')).text();
    expect(ics).toContain('(Christmas Day: may move)');
  });
});

describe('GET /v1/items', () => {
  it("finds items by what people type, with the council's own bin when asked", async () => {
    const app = createApp(makeService().service);
    const res = await app.request('/v1/items?q=pizza%20box&council=qld/test');
    expect(res.status).toBe(200);
    const { items } = (await res.json()) as { items: Array<Record<string, unknown>> };
    expect(items[0]).toMatchObject({ slug: 'pizza-boxes', bin: 'recycling' });
    expect(String(items[0]?.url)).toMatch(/\/which-bin\/pizza-boxes$/);
    expect(items[0]?.council).toHaveProperty('bin');
  });

  it('turns away a council it does not know', async () => {
    const app = createApp(makeService().service);
    expect((await app.request('/v1/items?q=foil&council=nsw/nowhere')).status).toBe(400);
  });
});
