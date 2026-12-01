import type { AustralianState } from '../core/types.js';
import { type Located, nearest } from './nearest.js';
import { REFUND_POINTS } from './refund-points.generated.js';

/**
 * Where to return drink containers for a 10 cent refund, from each state's container deposit
 * scheme (`npm run build:refund-points`). Victoria's scheme doesn't allow its locations to be
 * republished, and the NT's list can't be read automatically, so those link to the official finder.
 */

export type RefundPointKind = 'depot' | 'machine' | 'counter' | 'drop-off' | 'donation';

export interface RefundPoint extends Located {
  name: string;
  kind: RefundPointKind;
  address: string;
  state: AustralianState;
  /** Its own page on the scheme's website, when it has one. */
  link?: string;
  /** The supported council whose area it's in, if any. */
  council?: string;
}

const ALL: RefundPoint[] = REFUND_POINTS.map(
  ([name, kind, latitude, longitude, address, state, link, council]) => ({
    name,
    kind,
    latitude,
    longitude,
    address,
    state,
    ...(link ? { link } : {}),
    ...(council ? { council } : {}),
  }),
);

/** The refund points in a council's area. */
export const refundPointsIn = (councilId: string) =>
  ALL.filter((point) => point.council === councilId);

/** Whether Bin Days lists a state's refund points itself. */
export const listsRefundPoints = (state: AustralianState) =>
  ALL.some((point) => point.state === state);

/** How many refund points a state has, of those Bin Days lists. */
export const refundPointCount = (state: AustralianState) =>
  ALL.filter((point) => point.state === state).length;

/** The closest refund points to a point in a state, nearest first, with distances. */
export const nearestRefundPoints = (from: Located, state: AustralianState, count: number) =>
  nearest(
    ALL.filter((point) => point.state === state),
    from,
    count,
  );
