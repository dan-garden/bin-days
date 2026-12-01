/**
 * Writes `src/places/census.generated.ts`: population, homes, and the share of houses, townhouses
 * and apartments for each supported council and each of their suburbs, from the 2021 Census
 * General Community Profile (tables G01 and G36). Run it with `npm run build:census` after adding
 * councils or suburbs, and switch the URLs to the 2026 Census once it's out.
 *
 * Source: Australian Bureau of Statistics, Census of Population and Housing 2021, CC BY 4.0.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AustralianState } from '../src/core/types.js';
import { ALL_COUNCILS } from '../src/councils/index.js';
import { SUBURBS } from '../src/councils/suburbs.generated.js';
import { readSheet } from './xlsx.js';

const PACKS = 'https://www.abs.gov.au/census/find-census-data/datapacks/download/2021_GCP';
/** The ABS numbers the states and territories in this order, from 1. */
const STATES: AustralianState[] = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'];

/** Councils renamed since 2021 have new codes; the 2021 Census knows them by their old ones. */
const CODES_IN_2021: Record<string, string> = { '24700': '25250' }; // Merri-bek was Moreland

const scratch = mkdtempSync(join(tmpdir(), 'bin-days-census-'));

async function download(level: 'LGA' | 'SAL') {
  const file = join(scratch, `${level}.zip`);
  const response = await fetch(`${PACKS}_${level}_for_AUS_short-header.zip`);
  if (!response.ok) throw new Error(`Census ${level} pack: ${response.status}`);
  writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  return file;
}

/** A Census table from a pack, by area code: each row's columns by name. */
function table(zip: string, name: string): Map<string, Record<string, number>> {
  const path = execFileSync('unzip', ['-Z1', zip])
    .toString()
    .split('\n')
    .find((p) => p.endsWith(name));
  if (!path) throw new Error(`No ${name} in ${zip}`);
  const [head = '', ...lines] = execFileSync('unzip', ['-p', zip, path], {
    maxBuffer: 256 * 1024 * 1024,
  })
    .toString()
    .trim()
    .split(/\r?\n/);
  const columns = head.split(',');
  return new Map(
    lines.map((line) => {
      const cells = line.split(',');
      return [cells[0] ?? '', Object.fromEntries(columns.map((c, i) => [c, Number(cells[i])]))];
    }),
  );
}

type Row = [
  population: number,
  homes: number,
  houses: number,
  townhouses: number,
  apartments: number,
];

/** Population and the mix of homes for some areas added together. */
function row(
  codes: string[],
  people: Map<string, Record<string, number>>,
  dwellings: Map<string, Record<string, number>>,
): Row | undefined {
  const sum = (map: typeof people, column: string) =>
    codes.reduce((total, code) => total + (map.get(code)?.[column] ?? 0), 0);
  const homes = sum(dwellings, 'OPDs_Tot_OPDs_Dwellings');
  if (!homes) return undefined;
  const share = (column: string) => Math.round((sum(dwellings, column) / homes) * 100);
  return [
    sum(people, 'Tot_P_P'),
    homes,
    share('OPDs_Separate_house_Dwellings'),
    share('OPDs_SD_r_t_h_th_Tot_Dwgs'),
    share('OPDs_Flt_apart_Tot_Dwgs'),
  ];
}

try {
  const lga = await download('LGA');
  const sal = await download('SAL');
  const councils: Record<string, Row> = {};
  const [lgaPeople, lgaHomes] = [table(lga, '_G01_AUST_LGA.csv'), table(lga, '_G36_AUST_LGA.csv')];
  for (const council of ALL_COUNCILS) {
    const found = row(
      council.lgaCodes.map((code) => `LGA${CODES_IN_2021[code] ?? code}`),
      lgaPeople,
      lgaHomes,
    );
    if (found) councils[council.id] = found;
  }

  // Suburb codes don't say the suburb's name; the pack's geography list does.
  execFileSync('unzip', [
    '-o',
    '-q',
    sal,
    'Metadata/2021Census_geog_desc_1st_2nd_3rd_release.xlsx',
    '-d',
    scratch,
  ]);
  const names = readSheet(
    join(scratch, 'Metadata/2021Census_geog_desc_1st_2nd_3rd_release.xlsx'),
    '2021_ASGS_Non_ABS_Structures',
  )
    .filter(([structure]) => structure === 'SAL')
    // "Richmond (Vic.)" is Richmond in Victoria; the first digit of the code is the state.
    .map(
      ([, code = '', , name = '']) =>
        [`${STATES[Number(code[3]) - 1]}/${name.replace(/\s*\(.*\)$/, '')}`, code] as const,
    );
  const codeOf = new Map<string, string>(names);
  const [salPeople, salHomes] = [table(sal, '_G01_AUST_SAL.csv'), table(sal, '_G36_AUST_SAL.csv')];
  const suburbs: Record<string, Row> = {};
  for (const council of ALL_COUNCILS)
    for (const [name] of SUBURBS[council.id] ?? []) {
      const key = `${council.state}/${name}`;
      const code = codeOf.get(key);
      const found = code && row([code], salPeople, salHomes);
      if (found) suburbs[key] = found;
    }

  writeFileSync(
    'src/places/census.generated.ts',
    `// Written by \`npm run build:census\`. Do not edit.
// Source: Australian Bureau of Statistics, Census of Population and Housing 2021, General Community Profile (G01, G36), CC BY 4.0.
type Row = [population: number, homes: number, houses: number, townhouses: number, apartments: number];

export const CENSUS_COUNCILS: Record<string, Row> = ${JSON.stringify(councils)};

export const CENSUS_SUBURBS: Record<string, Row> = ${JSON.stringify(suburbs)};
`,
  );
  console.log(`${Object.keys(councils).length} councils, ${Object.keys(suburbs).length} suburbs`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
