/**
 * Writes `src/places/facilities.generated.ts`: the waste facilities residents can use or would
 * want to know about (tips and transfer stations, reuse shops, e-waste drop-offs and recycling
 * sorting centres), each with the supported council whose area it's in. Run it with
 * `npm run build:facilities` when Geoscience Australia updates the database, or after adding councils.
 *
 * Source: Geoscience Australia, National Waste Management Facilities database (CC BY 4.0).
 */
import { writeFileSync } from 'node:fs';
import { createHttpClient, getJson } from '../src/core/http.js';
import type { FacilityKind } from '../src/places/facilities.js';
import { councilAt } from './council-at.js';

const SOURCE = 'https://d28rz98at9flks.cloudfront.net/147594/147594_00_1.json';

/** The database's facility types we show, by kind. Soft plastics drop-offs are left out: they predate REDcycle's 2022 collapse. */
const KINDS: Record<string, FacilityKind> = {
  'TRANSFER STATION': 'tip',
  'LANDFILL – PUTRESCIBLE': 'tip',
  LANDFILL: 'tip',
  'LANDFILL – NOT CLASSIFIED': 'tip',
  'REUSE SHOP': 'reuse',
  'E-WASTE DROP-OFF FACILITY': 'ewaste',
  'MATERIALS RECOVERY FACILITY (MRF)': 'sorting',
};

/** Short words kept in capitals when a name is turned from ALL CAPS into Title Case. */
const ACRONYMS = new Set([
  'MRF',
  'RRC',
  'RRF',
  'WTS',
  'TS',
  'NSW',
  'QLD',
  'VIC',
  'SA',
  'WA',
  'NT',
  'ACT',
  'TAS',
  'EPA',
  'CBD',
  'NE',
  'NW',
  'SE',
  'SW',
]);
const titleCase = (text: string) =>
  text
    .toLowerCase()
    .replace(/\b[\w']+/g, (word) =>
      ACRONYMS.has(word.toUpperCase())
        ? word.toUpperCase()
        : word[0]?.toUpperCase() + word.slice(1),
    )
    .replace(/\s+/g, ' ')
    .trim();

interface Feature {
  geometry?: { coordinates: [number, number] };
  properties: Record<string, string | null>;
}

const { features } = await getJson<{ features: Feature[] }>(createHttpClient(), SOURCE);

type Row = [
  name: string,
  kind: FacilityKind,
  latitude: number,
  longitude: number,
  address: string,
  council?: string,
];
const rows: Row[] = [];
for (const { geometry, properties: p } of features) {
  const kind = KINDS[p.FACILITY_INFRASTRUCTURE_TYPE ?? ''];
  if (!kind || p.OPERATIONAL_STATUS !== 'OPERATIONAL' || !geometry) continue;
  const [longitude, latitude] = geometry.coordinates;
  const council = councilAt(p.STATE ?? '', latitude, longitude);
  const address = [p.ADDRESS, p.SUBURB, p.STATE, p.POSTCODE].filter(Boolean).join(' ');
  const row: [string, FacilityKind, number, number, string] = [
    titleCase(p.FACILITY_NAME || p.FACILITY_OWNER || 'Waste facility'),
    kind,
    Number(latitude.toFixed(5)),
    Number(longitude.toFixed(5)),
    titleCase(address).replace(/ (NSW|VIC|QLD|SA|WA|TAS|NT|ACT) /, ' $1 '),
  ];
  rows.push(council ? [...row, council] : row);
}
rows.sort((a, b) => a[0].localeCompare(b[0]));

writeFileSync(
  'src/places/facilities.generated.ts',
  `// Written by \`npm run build:facilities\`. Do not edit.
// Source: Geoscience Australia, National Waste Management Facilities database, CC BY 4.0.
import type { FacilityKind } from './facilities.js';

export const FACILITIES: Array<
  [name: string, kind: FacilityKind, latitude: number, longitude: number, address: string, council?: string]
> = ${JSON.stringify(rows)};
`,
);
console.log(
  `${rows.length} facilities, ${rows.filter((row) => row[5]).length} in supported councils`,
);
