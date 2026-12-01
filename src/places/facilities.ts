import { FACILITIES } from './facilities.generated.js';
import { type Located, nearest } from './nearest.js';

/**
 * Tips, transfer stations, reuse shops, e-waste drop-offs and recycling sorting centres, from
 * Geoscience Australia's National Waste Management Facilities database (`npm run build:facilities`).
 * For "where's my nearest tip?" on suburb pages and the list of facilities on council pages.
 */

export type FacilityKind = 'tip' | 'reuse' | 'ewaste' | 'sorting';

export interface Facility extends Located {
  name: string;
  kind: FacilityKind;
  address: string;
  /** The supported council whose area it's in, if any. */
  council?: string;
}

const ALL: Facility[] = FACILITIES.map(([name, kind, latitude, longitude, address, council]) => ({
  name,
  kind,
  latitude,
  longitude,
  address,
  ...(council ? { council } : {}),
}));

/** The facilities in a council's area, tips first. */
export const facilitiesIn = (councilId: string): Facility[] =>
  ALL.filter((facility) => facility.council === councilId).sort(
    (a, b) => Number(b.kind === 'tip') - Number(a.kind === 'tip') || a.name.localeCompare(b.name),
  );

/** The closest facilities of some kinds to a point, nearest first, with distances. */
export const nearestFacilities = (from: Located, kinds: FacilityKind[], count: number) =>
  nearest(
    ALL.filter((facility) => kinds.includes(facility.kind)),
    from,
    count,
  );
