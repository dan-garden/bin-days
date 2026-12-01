import type { AustralianState } from '../core/types.js';
import { STATE_WASTE, WASTE_STATS } from './waste-stats.generated.js';

/**
 * How much rubbish and recycling a council's households put out, from the state surveys that
 * publish it by council: NSW and Victoria (`npm run build:waste-stats`). Other states only publish
 * statewide or regional figures.
 */

export interface WasteStats {
  /** The financial year, e.g. "2024–25". */
  year: string;
  /** Everything collected from kerbside bins, in kg per person per year. */
  perPerson: number;
  /** Of that, the red bin's: what goes to landfill. */
  rubbish: number;
  /** The share of kerbside waste recycled or composted, in whole per cent. */
  recycled: number;
  /** The council's standard yearly waste charge for a house, in dollars (NSW only). */
  charge?: number;
  /** The state's figures for the same year, for comparison. */
  state: { perPerson: number; rubbish: number; recycled: number };
  source: { name: string; url: string };
}

export const SOURCES: Partial<Record<AustralianState, { name: string; url: string }>> = {
  NSW: {
    name: 'NSW EPA, Local Government Waste Data Survey',
    url: 'https://datasets.seed.nsw.gov.au/dataset/local-government-waste-data-survey-2024-25',
  },
  VIC: {
    name: 'EPA Victoria, Local Government Annual Waste Services Survey',
    url: 'https://www.epa.vic.gov.au/victorian-local-government-waste-data-dashboard',
  },
};

export function wasteStats(councilId: string, state: AustralianState): WasteStats | undefined {
  const row = WASTE_STATS[councilId];
  const average = STATE_WASTE[state];
  const source = SOURCES[state];
  if (!row || !average || !source) return undefined;
  const [perPerson, rubbish, recycled, charge] = row;
  return {
    year: average.year,
    perPerson,
    rubbish,
    recycled,
    ...(charge ? { charge } : {}),
    state: average,
    source,
  };
}
