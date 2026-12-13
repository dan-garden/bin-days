import { readFileSync } from 'node:fs';
import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { SHELL as BUILT_SHELL } from '../src/api/shell.generated.js';
import { addSiteRoutes, type SiteOptions } from '../src/api/site.js';
import { CouncilRegistry } from '../src/councils/registry.js';
import type { CouncilAdapter } from '../src/councils/types.js';

const council = (
  id: string,
  name: string,
  extra: Partial<CouncilAdapter> = {},
): CouncilAdapter => ({
  id,
  name,
  state: 'QLD',
  lgaCodes: [id],
  timezone: 'Australia/Brisbane',
  getSchedule: async () => ({ matchedAddress: '', services: [] }),
  ...extra,
});

const SHELL =
  '<html><head><!--seo:head--><title>Default</title><!--/seo:head--></head><body><div id="root"><!--seo:body--></div><script src="/assets/app.js"></script></body></html>';

function site(options: SiteOptions = {}) {
  const app = new Hono();
  const registry = new CouncilRegistry([
    council('qld/brisbane', 'Brisbane City Council', {
      website: 'https://example.org/bins?a=1&b=2',
    }),
    council('vic/ballarat', 'City of Ballarat', { state: 'VIC' }),
  ]);
  addSiteRoutes(app, registry, { shell: SHELL, ...options });
  return app;
}

const get = async (path: string, options?: SiteOptions) => {
  const response = await site(options).request(`https://binday.test${path}`);
  return { response, body: await response.text() };
};

describe('website pages', () => {
  it('serves the home page as the UI with crawlable content in it', async () => {
    const { response, body } = await get('/');
    expect(response.headers.get('cache-control')).toContain('s-maxage');
    expect(body).toContain(
      '<title>Find your bin day: which bins go out this week? | Bin Days</title>',
    );
    // The questions people search, answered on the page and in its FAQ markup.
    expect(body).toContain('<summary>What bins go out this week?</summary>');
    expect(body).toContain('"@type":"FAQPage"');
    expect(body).not.toContain('<title>Default</title>');
    expect(body).toContain('<link rel="canonical" href="https://binday.test/" />');
    expect(body).toContain(
      '<meta property="og:image" content="https://binday.test/og-image.png" />',
    );
    expect(body).toContain('Free for 2 Australian councils, including Brisbane.');
    expect(body).toContain('<a href="/bin-days/qld">Queensland bin days</a>');
    expect(body).toContain('<a href="/bin-days/qld/brisbane">Brisbane bin day</a>');
    expect(body).toContain('<a href="/bin-days/vic/ballarat">Ballarat bin day</a>');
    expect(body).toContain('<script src="/assets/app.js"></script>'); // the UI still loads
  });

  it('gives each council its own page, title and data for the UI', async () => {
    const { body } = await get('/bin-days/QLD/brisbane');
    expect(body).toContain('<title>Brisbane bin days: which bins go out this week | QLD</title>');
    expect(body).toContain(
      '<link rel="canonical" href="https://binday.test/bin-days/qld/brisbane" />',
    );
    expect(body).toContain('<h1 class="hero-title">Brisbane bin day</h1>');
    expect(body).toContain('href="https://example.org/bins?a=1&amp;b=2"'); // escaped
    const data = /<script id="page-data"[^>]*>(.*?)<\/script>/.exec(body)?.[1];
    const { suburbs, bins, faq, local, whichBin, ...rest } = JSON.parse(data ?? '');
    // Brisbane's green bin is for garden waste only, so food scraps go in general waste.
    expect(whichBin[0]).toMatchObject({ name: 'Food scraps', bin: { colour: '#e03131' } });
    expect(suburbs).toContain('Fortitude Valley');
    // What's particular to Brisbane: how its bins compare, its homes, and its tips and refund points.
    expect(local.where).toBe('Brisbane');
    expect(local.compare.length).toBeGreaterThan(0);
    expect(local.homes.homes).toBeGreaterThan(100_000);
    expect(local.facilities.every((f: { council: string }) => f.council === 'qld/brisbane')).toBe(
      true,
    );
    expect(local.refunds.scheme).toBe('Containers for Change');
    expect(local.refunds.points.length).toBeGreaterThan(0);
    expect(body).toContain('<h2>Tips and drop-offs in Brisbane</h2>');
    // Searched-for questions about the place, answered from its facts, in its FAQ markup too.
    const questions = faq.map((item: { question: string }) => item.question);
    expect(questions).toContain('Where are the tips in Brisbane?');
    expect(questions).toContain('Where can I return containers for 10c in Brisbane?');
    expect(body).toContain('"name":"Where can I return containers for 10c in Brisbane?"');
    // The council's bins, as recorded by `npm run build:bins`, and questions answered from them.
    expect(bins.map((bin: { type: string }) => bin.type)).toContain('general');
    expect(faq[0].question).toBe('When is bin day in Brisbane?');
    expect(rest).toEqual({
      trail: [
        { name: 'Queensland', path: '/bin-days/qld' },
        { name: 'Brisbane bin day', path: '/bin-days/qld/brisbane' },
      ],
      council: {
        id: 'qld/brisbane',
        name: 'Brisbane City Council',
        state: 'QLD',
        website: 'https://example.org/bins?a=1&b=2',
      },
      nearby: [],
      councilCount: 2,
    });
    const types = [];
    for (const block of body.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) {
      const item = JSON.parse(block[1] ?? '');
      expect(item['@context']).toBe('https://schema.org');
      types.push(item['@type']);
    }
    expect(types).toEqual([
      'WebApplication',
      'WebSite',
      'Organization',
      'BreadcrumbList',
      'GovernmentService',
      'FAQPage',
    ]);
    // The questions are on the page too, for readers without JavaScript.
    expect(body).toContain('<summary>When is bin day in Brisbane?</summary>');
  });

  it('gives each state a page listing its councils', async () => {
    const { body } = await get('/bin-days/VIC');
    expect(body).toContain('<title>VIC bin days: which bins go out this week | Victoria</title>');
    expect(body).toMatch(/Find your bin day in Victoria: Ballarat\./);
    expect(body).toContain('<link rel="canonical" href="https://binday.test/bin-days/vic" />');
    expect(body).toContain('<a href="/bin-days/vic/ballarat">Ballarat bin day</a>');
    expect(body).not.toContain('/bin-days/qld/brisbane');
    expect(body).toContain('"state":"VIC"');
    expect((await get('/bin-days/wa')).response.status).toBe(404); // no councils there
    expect((await get('/bin-days/zz')).response.status).toBe(404);
  });

  it('links a council to its state and its nearest neighbours', async () => {
    const square = (x: number, y: number) => ({
      type: 'Polygon',
      coordinates: [
        [
          [x, y],
          [x + 0.1, y],
          [x + 0.1, y + 0.1],
          [x, y],
        ],
      ],
    });
    const feature = (council: string, name: string, x: number, y: number) => ({
      type: 'Feature' as const,
      properties: { council, name, state: 'QLD' as const },
      geometry: square(x, y),
    });
    const coverage = async () => ({
      type: 'FeatureCollection' as const,
      features: [
        feature('qld/brisbane', 'Brisbane City Council', 153.0, -27.5),
        feature('qld/far', 'Far Away Shire Council', 145.0, -17.0),
        feature('qld/near', 'Near City Council', 153.2, -27.7),
      ],
    });
    const { body } = await get('/bin-days/qld/brisbane', { coverage });
    expect(body).toContain(
      '<nav class="shell-trail"><a href="/">Bin Days</a> › <a href="/bin-days/qld">Queensland</a> › Brisbane bin day</nav>',
    );
    const near = body.indexOf('/bin-days/qld/near');
    expect(near).toBeGreaterThan(-1);
    expect(near).toBeLessThan(body.indexOf('/bin-days/qld/far')); // nearest first
    expect(body).toContain('"@type":"BreadcrumbList"');

    // The page still works when the boundary service is down.
    const down = await get('/bin-days/qld/brisbane', {
      coverage: () => Promise.reject(new Error('down')),
    });
    expect(down.response.status).toBe(200);
    expect(down.body).not.toContain('Councils near');
  });

  it('returns 404 for a council that is not supported', async () => {
    expect((await get('/bin-days/qld/atlantis')).response.status).toBe(404);
  });

  it("gives each suburb a page under its council's", async () => {
    const { response, body } = await get('/bin-days/qld/brisbane/fortitude-valley');
    expect(response.status).toBe(200);
    expect(body).toContain(
      '<title>Fortitude Valley bin day &amp; bin collection | Brisbane QLD 4006</title>',
    );
    expect(body).toMatch(
      /<meta name="description" content="When is bin day in Fortitude Valley \(4006\)\? Brisbane City Council collects general waste/,
    );
    expect(body).toContain(
      '<link rel="canonical" href="https://binday.test/bin-days/qld/brisbane/fortitude-valley" />',
    );
    expect(body).toContain('<h1 class="hero-title">Fortitude Valley bin day</h1>');
    expect(body).toContain('Brisbane City Council collects the bins in Fortitude Valley.');
    expect(body).toContain('Fortitude Valley is in the Brisbane City Council area, postcode 4006.');
    expect(body).toContain('"postalCode":"4006"');
    // It links to the suburbs around it and back up to its council, and tells the UI where it is.
    expect(body).toContain('<a href="/bin-days/qld/brisbane/new-farm">New Farm bin day</a>');
    expect(body).toContain('<a href="/bin-days/qld/brisbane">Brisbane bin day</a>');
    expect(body).toMatch(
      /"suburb":\{"name":"Fortitude Valley","latitude":-27\.\d+,"longitude":153\.\d+,"postcode":"4006"\}/,
    );
  });

  it("lists a council's suburbs on its page and in the sitemap, and has no page for others", async () => {
    const council = await get('/bin-days/qld/brisbane');
    expect(council.body).toContain(
      '<a href="/bin-days/qld/brisbane/fortitude-valley">Fortitude Valley bin day</a>',
    );
    const sitemap = await get('/sitemap.xml');
    expect(sitemap.body).toContain(
      '<loc>https://binday.test/bin-days/qld/brisbane/paddington</loc>',
    );
    expect((await get('/bin-days/qld/brisbane/atlantis')).response.status).toBe(404);
    // A suburb only has a page under the council it is in.
    expect((await get('/bin-days/vic/ballarat/paddington')).response.status).toBe(404);
  });

  it('serves the written pages and guides, with their own titles and breadcrumbs', async () => {
    const guide = await get('/guides/bin-day-calendar');
    expect(guide.response.status).toBe(200);
    expect(guide.body).toContain('<h1 class="hero-title">Put your bin days in your calendar</h1>');
    expect(guide.body).toContain('<meta property="og:type" content="article" />');
    expect(guide.body).toContain('"@type":"Article"');
    expect(guide.body).not.toContain('"@type":"WebApplication"');
    expect(guide.body).toContain(
      '<a href="/guides">Guides</a> › Put your bin days in your calendar',
    );
    // A guide links on to the others.
    expect(guide.body).toContain('<a href="/guides/moving-house">');

    const guides = await get('/guides');
    expect(guides.body).toContain(
      '<a href="/guides/bin-lid-colours">What each bin lid colour means</a>',
    );
    for (const path of ['/about', '/privacy', '/contact']) {
      expect((await get(path)).response.status).toBe(200);
    }
    expect((await get('/guides/nope')).response.status).toBe(404);

    // Every page links to them, and the sitemap lists them.
    expect((await get('/')).body).toContain('<a href="/privacy">Privacy</a>');
    expect((await get('/sitemap.xml')).body).toContain(
      '<loc>https://binday.test/guides/moving-house</loc>',
    );
  });

  it('serves the page from the same build as the scripts in public/', () => {
    // If this fails, run `npm run build:web`: the server would name scripts that don't exist.
    expect(BUILT_SHELL).toBe(
      readFileSync(new URL('../public/index.html', import.meta.url), 'utf8'),
    );
  });

  it('opens a shared address link on that address, and keeps it out of search results', async () => {
    const { body } = await get('/address/2/15+Example+Street,+Nerang+QLD');
    expect(body).toContain('<title>Bin days for 2/15 Example Street, Nerang QLD</title>');
    expect(body).toContain('"address":"2/15 Example Street, Nerang QLD"');
    expect(body).toContain('<meta name="robots" content="noindex" />');
    expect(body).not.toContain('rel="canonical"');
    expect((await get('/sitemap.xml')).body).not.toContain('/address/');
  });

  it('sends the old page addresses, and the bare parent, somewhere real', async () => {
    const old = await get('/bin-day/qld/brisbane');
    expect(old.response.status).toBe(301);
    expect(old.response.headers.get('location')).toBe('/bin-days/qld/brisbane');
    for (const path of ['/bin-days', '/bin-day']) {
      expect((await get(path)).response.headers.get('location')).toBe('/');
    }
  });

  it('uses the configured site address for canonical links', async () => {
    const { body } = await get('/', { siteUrl: 'https://binday.example/' });
    expect(body).toContain('<link rel="canonical" href="https://binday.example/" />');
  });
});

describe('files for crawlers and language models', () => {
  it('lists every page in the sitemap and points robots at it', async () => {
    const sitemap = await get('/sitemap.xml');
    expect(sitemap.response.headers.get('content-type')).toContain('application/xml');
    // The site's own pages come first, then every suburb's.
    const pages = [...sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(pages.slice(0, 5)).toEqual([
      'https://binday.test/',
      'https://binday.test/bin-days/qld',
      'https://binday.test/bin-days/vic',
      'https://binday.test/bin-days/qld/brisbane',
      'https://binday.test/bin-days/vic/ballarat',
    ]);
    expect((await get('/robots.txt')).body).toContain('Sitemap: https://binday.test/sitemap.xml');
  });

  it('gives councils, their suburbs and states their own share images, and lists a state', async () => {
    const council = await get('/bin-days/qld/brisbane');
    expect(council.body).toContain(
      'content="https://binday.test/covers/bin-days-qld-brisbane.png"',
    );
    const state = await get('/bin-days/qld');
    expect(state.body).toContain('content="https://binday.test/covers/bin-days-qld.png"');
    expect(state.body).toContain('"@type":"ItemList"');
    expect(state.body).toContain('"url":"https://binday.test/bin-days/qld/brisbane"');
    const sitemap = await get('/sitemap.xml');
    expect(sitemap.body).toMatch(/qld\/brisbane<\/loc><lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  });

  it('gives each written page its own share image and article details', async () => {
    const { body } = await get('/guides/kids/which-bin');
    expect(body).toContain(
      '<meta property="og:image" content="https://binday.test/covers/guides-kids-which-bin.png" />',
    );
    expect(body).toContain('<meta property="article:section" content="For kids" />');
    expect(body).toMatch(/"image":"https:\/\/binday\.test\/covers\/guides-kids-which-bin\.png"/);
    expect(body).toContain('"suggestedMinAge":6');
    // Pages without their own keep the site's.
    expect((await get('/')).body).toContain('content="https://binday.test/og-image.png"');
  });

  it('publishes the bin data as a page with charts, a dataset and a CSV', async () => {
    const page = await get('/data/bin-collections');
    expect(page.response.status).toBe(200);
    expect(page.body).toContain('class="chart"');
    expect(page.body).toContain('"@type":"Dataset"');
    expect(page.body).toContain('"@id":"https://binday.test/#organization"');
    const csv = await get('/data/bin-collections.csv');
    expect(csv.response.headers.get('content-type')).toContain('text/csv');
    const [header, ...rows] = csv.body.trim().split('\n');
    expect(header).toBe(
      'council_id,council,state,bin_type,bin_name,lid_colour,frequency,food_scraps',
    );
    // Only the councils this site has.
    expect(new Set(rows.map((row) => row.split(',')[0]))).toEqual(
      new Set(['qld/brisbane', 'vic/ballarat']),
    );
    const sitemap = await get('/sitemap.xml');
    expect(sitemap.body).toMatch(/bin-collections<\/loc><lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  });

  it('explains the API to language models in llms.txt', async () => {
    const { body } = await get('/llms.txt');
    expect(body).toMatch(/^# Bin Days\n\n> /);
    expect(body).toContain('https://binday.test/v1/collections?address=');
    expect(body).toContain('- [City of Ballarat](https://binday.test/bin-days/vic/ballarat)');
    // Quotable answers, a link to send people to, and the full text.
    expect(body).toContain(
      '[Which bin do pizza boxes go in?](https://binday.test/which-bin/pizza-boxes): ',
    );
    expect(body).toContain('https://binday.test/address/');
    expect(body).toContain('(https://binday.test/llms-full.txt)');
    const full = await get('/llms-full.txt');
    expect(full.response.headers.get('content-type')).toContain('text/markdown');
    expect(full.body).toContain('### Which bin do batteries go in?');
    expect(full.body).toContain('Sources: [');
    expect(full.body).not.toContain('](/');
  });
});
