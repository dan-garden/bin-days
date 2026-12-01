/**
 * Writes `src/places/waste-stats.generated.ts`: kerbside waste per person, rubbish per person,
 * the share recycled, and (NSW) the yearly waste charge for each supported council, plus each
 * state's average, from the state surveys that publish them by council. Run it with
 * `npm run build:waste-stats` when a new year's survey is out; each release has a new address,
 * so update `NSW_FILE` and `VIC_FILE` (and the year in `SOURCES` in waste-stats.ts) then.
 *
 * Sources: NSW EPA Local Government Waste Data Survey (CC BY 4.0); EPA Victoria Local Government
 * Annual Waste Services Survey (CC BY 4.0).
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ALL_COUNCILS } from '../src/councils/index.js';
import { readSheet } from './xlsx.js';

const NSW_FILE = {
  year: '2024–25',
  url: 'https://datasets.seed.nsw.gov.au/dataset/3711facb-9060-4abf-a61e-c6fe3edabd9a/resource/72ffea4b-8b06-4bf1-8a25-8c882b5a0267/download/local-government-waste-data-survey-council-data-2024-25.xlsx',
};
const VIC_FILE = {
  year: '2023–24',
  sheet: 'VLGAS v2025.03',
  url: 'https://www.epa.vic.gov.au/sites/default/files/2026-06/victorian-local-government-waste-data-release-notes-2025.03.xlsx',
};

type Row = [perPerson: number, rubbish: number, recycled: number, charge?: number];
interface Figures {
  /** The supported council, if it is one; every council counts towards the state's average. */
  council?: string;
  population: number;
  /** Tonnes a year. */
  collected: number;
  rubbish: number;
  recycled: number;
  charge?: number;
}

const scratch = mkdtempSync(join(tmpdir(), 'bin-days-waste-'));
async function download(url: string, name: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const file = join(scratch, name);
  writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  return file;
}

/** A council's figures as kg per person and a share, and the state's population-weighted average. */
function summarise(figures: Figures[], year: string) {
  const rows: Record<string, Row> = {};
  for (const f of figures) {
    if (!f.council || !f.population || !f.collected) continue;
    const row: [number, number, number] = [
      Math.round((f.collected / f.population) * 1000),
      Math.round((f.rubbish / f.population) * 1000),
      Math.round((f.recycled / f.collected) * 100),
    ];
    rows[f.council] = f.charge ? [...row, f.charge] : row;
  }
  const total = (key: 'population' | 'collected' | 'rubbish' | 'recycled') =>
    figures.reduce((sum, f) => sum + (f.population && f.collected ? f[key] : 0), 0);
  const average = {
    year,
    perPerson: Math.round((total('collected') / total('population')) * 1000),
    rubbish: Math.round((total('rubbish') / total('population')) * 1000),
    recycled: Math.round((total('recycled') / total('collected')) * 100),
  };
  return { rows, average };
}

const number = (text: string | undefined) => Number(text) || 0;

try {
  // NSW: per-capita tonnes by council, keyed by ABS LGA code, and the yearly charge.
  const nswFile = await download(NSW_FILE.url, 'nsw.xlsx');
  const charges = new Map(
    readSheet(nswFile, 'Kerbside Service Information').map((r) => [r[0], number(r[4])] as const),
  );
  const byCode = new Map(
    ALL_COUNCILS.flatMap((c) => c.lgaCodes.map((code) => [code, c.id] as const)),
  );
  const nsw = readSheet(nswFile, 'Kerbside Bins Per Capita and HH').flatMap((r): Figures[] => {
    const council = byCode.get(r[0] ?? '');
    const population = number(r[4]);
    if (!/^\d{5}$/.test(r[0] ?? '')) return [];
    // Columns 6, 7 and 10: collected, recycled and red-bin tonnes per person.
    return [
      {
        ...(council ? { council } : {}),
        population,
        collected: number(r[6]) * population,
        recycled: number(r[7]) * population,
        rubbish: number(r[10]) * population,
        ...(charges.get(r[0] ?? '') ? { charge: charges.get(r[0] ?? '') ?? 0 } : {}),
      },
    ];
  });

  // Victoria: tonnes by council, keyed by its name; take the latest year.
  const key = (name: string) =>
    name
      .toLowerCase()
      .replace(/\b(city|shire|rural|borough|council|of|the)\b/g, '')
      .replace(/[^a-z]/g, '');
  const byName = new Map(
    ALL_COUNCILS.filter((c) => c.state === 'VIC').map((c) => [key(c.name), c.id]),
  );
  const vicRows = readSheet(await download(VIC_FILE.url, 'vic.xlsx'), VIC_FILE.sheet);
  const latest = vicRows[vicRows.length - 1]?.[0];
  const vic = vicRows.flatMap((r): Figures[] => {
    const council = byName.get(key(r[1] ?? ''));
    if (r[0] !== latest) return [];
    // Rubbish, recycling, organics and glass: collected, and recycled or composted.
    const [garbage, recycling, recycledOut, organics, composted, glass] = [
      8, 13, 14, 22, 23, 29,
    ].map((i) => number(r[i]));
    return [
      {
        ...(council ? { council } : {}),
        population: number(r[2]),
        collected: (garbage ?? 0) + (recycling ?? 0) + (organics ?? 0) + (glass ?? 0),
        recycled: (recycledOut ?? 0) + (composted ?? 0) + (glass ?? 0),
        rubbish: garbage ?? 0,
      },
    ];
  });
  if (!latest?.startsWith(VIC_FILE.year.slice(0, 4)))
    throw new Error(`Victoria's latest year is ${latest}, not ${VIC_FILE.year}: update VIC_FILE`);

  const nswSummary = summarise(nsw, NSW_FILE.year);
  const vicSummary = summarise(vic, VIC_FILE.year);
  writeFileSync(
    'src/places/waste-stats.generated.ts',
    `// Written by \`npm run build:waste-stats\`. Do not edit.
// Sources: NSW EPA Local Government Waste Data Survey ${NSW_FILE.year}; EPA Victoria Local Government Annual Waste Services Survey ${VIC_FILE.year}. Both CC BY 4.0.
import type { AustralianState } from '../core/types.js';

/** Per council: kerbside kg per person, red-bin kg per person, % recycled, and the yearly charge for a house. */
export const WASTE_STATS: Record<string, [perPerson: number, rubbish: number, recycled: number, charge?: number]> = ${JSON.stringify({ ...nswSummary.rows, ...vicSummary.rows })};

/** Each state's figures across all its councils, weighted by population. */
export const STATE_WASTE: Partial<
  Record<AustralianState, { year: string; perPerson: number; rubbish: number; recycled: number }>
> = ${JSON.stringify({ NSW: nswSummary.average, VIC: vicSummary.average })};
`,
  );
  console.log(
    `NSW: ${Object.keys(nswSummary.rows).length} councils, ${JSON.stringify(nswSummary.average)}; VIC: ${Object.keys(vicSummary.rows).length} councils, ${JSON.stringify(vicSummary.average)}`,
  );
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
