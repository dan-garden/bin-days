import type { AustralianState } from '../core/types.js';
import { CENSUS_COUNCILS, CENSUS_SUBURBS } from './census.generated.js';

/**
 * Who lives in a council or suburb, and in what kind of home, from the 2021 Census
 * (`npm run build:census`). Homes matter for bins: apartments often share bins, and their waste is
 * collected differently from a house's.
 */

export interface Homes {
  population: number;
  /** Occupied private dwellings. */
  homes: number;
  /** Shares of those homes, in whole per cent. */
  houses: number;
  townhouses: number;
  apartments: number;
}

const homes = (row: readonly number[] | undefined): Homes | undefined =>
  row && {
    population: row[0] ?? 0,
    homes: row[1] ?? 0,
    houses: row[2] ?? 0,
    townhouses: row[3] ?? 0,
    apartments: row[4] ?? 0,
  };

export const councilHomes = (councilId: string) => homes(CENSUS_COUNCILS[councilId]);
export const suburbHomes = (state: AustralianState, suburb: string) =>
  homes(CENSUS_SUBURBS[`${state}/${suburb}`]);
