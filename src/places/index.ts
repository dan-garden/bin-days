import type { AustralianState } from '../core/types.js';
import { binsOf } from '../councils/bins.js';
import { STATE_NAMES, shortCouncilName } from '../councils/names.js';
import { binStats, frequencyOf, type StateStats, takesFood } from '../councils/stats.js';
import type { Suburb } from '../councils/suburbs.js';
import type { CouncilInfo } from '../councils/types.js';
import { councilHomes, type Homes, suburbHomes } from './census.js';
import { type Facility, facilitiesIn, nearestFacilities } from './facilities.js';
import {
  nearestRefundPoints,
  type RefundPoint,
  refundPointCount,
  refundPointsIn,
} from './refund-points.js';
import { STATE_FACTS, type StateFacts } from './states.js';
import { STATE_WASTE } from './waste-stats.generated.js';
import { SOURCES, type WasteStats, wasteStats } from './waste-stats.js';

/**
 * What's particular to a place about its rubbish and recycling, for its page: how its bins compare,
 * how much waste it puts out, its homes, its tips and drop-offs, and where to return containers.
 * Each part is there only when we have it for that place.
 */
export interface LocalFacts {
  /** The place, as people say it: "Southport", "Gold Coast", "Queensland". */
  where: string;
  /** The council, as people say it, on a council's or suburb's page: the waste figures are its. */
  council?: string;
  /** How the council's bins compare with others, one sentence each. */
  compare?: string[];
  waste?: WasteStats;
  homes?: Homes;
  /** Tips, reuse shops and drop-offs: in the council's area, or the nearest to a suburb. */
  facilities?: Array<Facility & { km?: number }>;
  refunds: {
    scheme: string;
    finder: string;
    /** In the council's area, or the nearest to a suburb. Empty where we can't list the state's. */
    points: Array<RefundPoint & { km?: number }>;
    /** How many refund points the area (or state) has, of those we list. */
    total: number;
  };
  /** On a state's page: its levy, rules and programs. */
  state?: StateFacts;
  /** On a state's page: how its councils' bins compare, from the councils Bin Days covers. */
  bins?: StateStats;
  /** On a state's page: its households' kerbside waste, where the state publishes it. */
  stateWaste?: {
    year: string;
    perPerson: number;
    recycled: number;
    source: { name: string; url: string };
  };
}

/** How many tips and drop-offs, and refund points, a council's page lists. */
const COUNCIL_LIST = 12;
/** How many of each a suburb's page lists, nearest first. */
const NEAREST = 3;

const stats = binStats();
const percent = (part: number, whole: number) => Math.round((part / whole) * 100);

/** "Collects general waste every week, like 66% of the 217 councils Bin Days covers." */
export function compareBins(council: CouncilInfo): string[] {
  const bins = binsOf(council.id);
  const state = stats.states.find((s) => s.state === council.state);
  const general = bins.find((bin) => bin.type === 'general');
  const lines: string[] = [];
  const weekly = stats.bins.general.frequency.weekly;
  if (general && frequencyOf(general) === 'weekly')
    lines.push(
      `Collects general waste every week, like ${percent(weekly, stats.councils)}% of the ${stats.councils} councils Bin Days covers.`,
    );
  else if (general && frequencyOf(general) === 'fortnightly')
    lines.push(
      `Collects general waste every fortnight, as only ${percent(stats.bins.general.frequency.fortnightly, stats.councils)}% of councils do; most collect it weekly.`,
    );
  if (bins.some(takesFood))
    lines.push(
      `Takes food scraps in the green bin (FOGO), as ${state?.fogo ?? 0} of the ${state?.councils ?? 0} ${STATE_NAMES[council.state]} councils covered do.`,
    );
  else if (bins.some((bin) => bin.type === 'organics'))
    lines.push(
      `Has a green bin for garden waste, but doesn't take food scraps in it; ${percent(stats.fogo, stats.councils)}% of councils covered do.`,
    );
  if (bins.some((bin) => bin.type === 'glass'))
    lines.push(
      `Has a separate purple-lid glass bin, one of ${stats.bins.glass.councils} councils covered that do.`,
    );
  return lines;
}

const refunds = (
  state: AustralianState,
  points: LocalFacts['refunds']['points'],
  total: number,
) => ({
  scheme: STATE_FACTS[state].scheme.name,
  finder: STATE_FACTS[state].scheme.finder,
  points,
  total,
});

export function councilFacts(council: CouncilInfo): LocalFacts {
  const homes = councilHomes(council.id);
  const waste = wasteStats(council.id, council.state);
  const facilities = facilitiesIn(council.id).slice(0, COUNCIL_LIST);
  const points = refundPointsIn(council.id);
  const compare = compareBins(council);
  return {
    where: shortCouncilName(council.name),
    council: shortCouncilName(council.name),
    ...(compare.length ? { compare } : {}),
    ...(waste ? { waste } : {}),
    ...(homes ? { homes } : {}),
    ...(facilities.length ? { facilities } : {}),
    refunds: refunds(council.state, points.slice(0, COUNCIL_LIST), points.length),
  };
}

export function suburbFacts(council: CouncilInfo, suburb: Suburb): LocalFacts {
  const homes = suburbHomes(council.state, suburb.name);
  const waste = wasteStats(council.id, council.state);
  const compare = compareBins(council);
  const round = <T extends { km: number }>(list: T[]) =>
    list.map((item) => ({ ...item, km: Math.round(item.km * 10) / 10 }));
  return {
    where: suburb.name,
    council: shortCouncilName(council.name),
    ...(compare.length ? { compare } : {}),
    ...(waste ? { waste } : {}),
    ...(homes ? { homes } : {}),
    facilities: round([
      ...nearestFacilities(suburb, ['tip'], 2),
      ...nearestFacilities(suburb, ['reuse', 'ewaste'], 1),
    ]),
    refunds: refunds(
      council.state,
      round(nearestRefundPoints(suburb, council.state, NEAREST)),
      refundPointCount(council.state),
    ),
  };
}

export function stateFacts(state: AustralianState): LocalFacts {
  const bins = stats.states.find((s) => s.state === state);
  const average = STATE_WASTE[state];
  const source = SOURCES[state];
  return {
    where: STATE_NAMES[state],
    refunds: refunds(state, [], refundPointCount(state)),
    state: STATE_FACTS[state],
    ...(bins ? { bins } : {}),
    ...(average && source
      ? {
          stateWaste: {
            year: average.year,
            perPerson: average.perPerson,
            recycled: average.recycled,
            source,
          },
        }
      : {}),
  };
}
