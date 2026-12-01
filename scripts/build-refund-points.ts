/**
 * Writes `src/places/refund-points.generated.ts`: every container deposit refund point we can list,
 * from each scheme's own public map data. Run it with `npm run build:refund-points` every month or
 * so, since points open and close. Victoria (CDS Vic) is left out because its terms forbid
 * republishing its locations; the NT's list sits behind a bot check, so it's left out too.
 */
import { writeFileSync } from 'node:fs';
import { createHttpClient, getJson, getText } from '../src/core/http.js';
import type { AustralianState } from '../src/core/types.js';
import type { RefundPointKind } from '../src/places/refund-points.js';
import { councilAt } from './council-at.js';

type Row = [
  name: string,
  kind: RefundPointKind,
  latitude: number,
  longitude: number,
  address: string,
  state: AustralianState,
  link?: string,
];
/** A row with its link ('' for none) and the supported council whose area it's in ('' for none). */
type Placed = [...Required<Row>, council: string];

const http = createHttpClient();
const round = (n: number | string) => Number(Number(n).toFixed(5));
const tidy = (text: string) => text.replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
const decode = (text: string) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;|&#8217;/g, "'")
    .replace(/&quot;/g, '"');

/** SA: EPA SA's collection depots, an open dataset (CC BY 4.0). */
async function southAustralia(): Promise<Row[]> {
  const { features } = await getJson<{
    features: Array<{
      geometry: { coordinates: [number, number] };
      properties: Record<string, string | number>;
    }>;
  }>(
    http,
    'https://data.sa.gov.au/data/dataset/2b292e74-0e72-421f-be81-a3c7d9438ffa/resource/badd40e1-4020-4ca1-abcf-20795efa36c0/download/epa_collectiondeports.geojson',
  );
  return features.map(({ geometry, properties: p }) => [
    tidy(String(p.DEPOT_NAME)),
    'depot',
    round(geometry.coordinates[1]),
    round(geometry.coordinates[0]),
    tidy(
      `${p.ADDRESS}, ${String(p.SUBURB).replace(/\b\w+/g, (w) => w[0] + w.slice(1).toLowerCase())} SA ${p.POSTCODE}`,
    ),
    'SA',
  ]);
}

/** NSW: Return and Earn's map page, which carries every point in its page data. */
async function newSouthWales(): Promise<Row[]> {
  const html = await getText(http, 'https://returnandearn.org.au/map');
  // The page streams its data as JSON strings in `self.__next_f.push([1, "..."])` calls.
  const text = [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)]
    .map(([, chunk]) => JSON.parse(chunk as string) as string)
    .join('');
  const start = text.indexOf('"returnPoints":');
  if (start < 0) throw new Error('Return and Earn: no returnPoints in the map page');
  const points = JSON.parse(extractArray(text, start + '"returnPoints":'.length)) as Array<{
    title: string;
    address: string;
    geopoint?: { lat: number; lng: number };
    isTemporarilyClosed?: boolean;
    type?: { slug?: string };
  }>;
  const KIND: Record<string, RefundPointKind> = {
    machine: 'machine',
    'over-the-counter': 'counter',
    depot: 'depot',
    centre: 'depot',
    'donation-station': 'donation',
  };
  return points.flatMap((p): Row[] =>
    p.geopoint && !p.isTemporarilyClosed
      ? [
          [
            tidy(p.title),
            KIND[p.type?.slug ?? ''] ?? 'counter',
            round(p.geopoint.lat),
            round(p.geopoint.lng),
            tidy(p.address),
            'NSW',
          ],
        ]
      : [],
  );
}

/** The JSON array that starts at `from` in some text. */
function extractArray(text: string, from: number): string {
  let depth = 0;
  let inString = false;
  for (let i = from; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (c === '\\') i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === '[' || c === '{') depth++;
    else if ((c === ']' || c === '}') && --depth === 0) return text.slice(from, i + 1);
  }
  throw new Error('Unterminated array');
}

/** Queensland and WA: Containers for Change's locator feed. */
async function containersForChange(state: 'QLD' | 'WA'): Promise<Row[]> {
  const points = await getJson<
    Array<{
      Name: string;
      Address: string;
      Suburb: string;
      Postcode: string;
      Latitude: string;
      Longitude: string;
      CRPType: Record<'DEP' | 'BD' | 'RVM' | 'POP' | 'DP', boolean>;
    }>
  >(
    http,
    `https://www.containersforchange.com.au/${state.toLowerCase()}/rest/crps?_format=hal_json`,
  );
  const kind = (t: Record<string, boolean>): RefundPointKind =>
    t.DEP ? 'depot' : t.RVM ? 'machine' : t.BD ? 'drop-off' : t.DP ? 'donation' : 'counter';
  return points
    .filter((p) => Number(p.Latitude) && Number(p.Longitude))
    .map((p) => [
      tidy(p.Name.split(' | ')[0] ?? p.Name),
      kind(p.CRPType),
      round(p.Latitude),
      round(p.Longitude),
      tidy(`${p.Address}, ${p.Suburb} ${state} ${p.Postcode}`),
      state,
    ]);
}

/** Tasmania: Recycle Rewards' map, from the `mapLocations` list in its page. */
async function tasmania(): Promise<Row[]> {
  const html = await getText(http, 'https://recyclerewards.com.au/where-to-return/');
  const list = /window\.mapLocations = (\[.*?\]);/s.exec(html)?.[1];
  if (!list) throw new Error('Recycle Rewards: no mapLocations in the page');
  const KIND: Record<string, RefundPointKind> = { rvm: 'machine', depot: 'depot', otc: 'counter' };
  return (
    JSON.parse(list) as Array<{
      title: string;
      link: string;
      location: [string, string];
      category: string;
    }>
  ).map((p) => [
    tidy(decode(p.title)),
    KIND[p.category] ?? 'drop-off',
    round(p.location[1]),
    round(p.location[0]),
    // The address is only in the page's link: /location/34-tasman-hwy-triabunna/.
    tidy(`${/\/location\/([^/]+)/.exec(p.link)?.[1]?.replace(/-/g, ' ') ?? ''} TAS`)
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .replace(/ Tas$/, ' TAS'),
    'TAS',
    p.link,
  ]);
}

/** The ACT: its scheme's return points page, one marker per point. */
async function act(): Promise<Row[]> {
  const html = await getText(http, 'https://actcds.org.au/return-points/');
  const kind = (image: string): RefundPointKind =>
    /depot/i.test(image)
      ? 'depot'
      : /vending/i.test(image)
        ? 'machine'
        : /donation/i.test(image)
          ? 'donation'
          : 'drop-off';
  return [
    ...html.matchAll(
      /class="marker"[^>]*data-lat="([-\d.]+)" data-lng="([-\d.]+)" data-img="([^"]*)"[\s\S]*?<a href="([^"]+)"[^>]*>([^<]+)<\/a>[\s\S]*?<p class="address">([^<]*)<\/p>/g,
    ),
  ].map(([, lat, lng, image, link, name, address]) => [
    tidy(decode(name ?? '')),
    kind(image ?? ''),
    round(lat ?? 0),
    round(lng ?? 0),
    tidy(decode(address ?? '').replace(/, Australia$/, '')),
    'ACT',
    link ?? '',
  ]);
}

const rows: Row[] = [];
for (const [scheme, read] of [
  ['SA', southAustralia],
  ['NSW', newSouthWales],
  ['QLD', () => containersForChange('QLD')],
  ['WA', () => containersForChange('WA')],
  ['TAS', tasmania],
  ['ACT', act],
] as const) {
  const found = await read();
  // A scheme that suddenly lists none has changed its page: fail rather than lose its points.
  if (!found.length) throw new Error(`${scheme}: no refund points found`);
  console.log(`${scheme}: ${found.length}`);
  rows.push(...found);
}
rows.sort((a, b) => a[5].localeCompare(b[5]) || a[0].localeCompare(b[0]));
const placed = rows.map((row): Placed => {
  const [, , latitude, longitude, , state, link] = row;
  return [...row.slice(0, 6), link ?? '', councilAt(state, latitude, longitude) ?? ''] as Placed;
});

writeFileSync(
  'src/places/refund-points.generated.ts',
  `// Written by \`npm run build:refund-points\`. Do not edit.
// Sources: each scheme's public refund point map (SA: EPA SA collection depots, CC BY 4.0).
import type { AustralianState } from '../core/types.js';
import type { RefundPointKind } from './refund-points.js';

/** Fetched ${new Date().toISOString().slice(0, 10)}. */
export const REFUND_POINTS: Array<
  [name: string, kind: RefundPointKind, latitude: number, longitude: number, address: string, state: AustralianState, link: string, council: string]
> = ${JSON.stringify(placed)};
`,
);
console.log(
  `${rows.length} refund points, ${placed.filter((row) => row[7]).length} in supported councils`,
);
