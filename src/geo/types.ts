import type { AddressParts, AustralianState } from '../core/types.js';

export interface GeocodeResult {
  latitude: number;
  longitude: number;
  formatted: string;
  suburb?: string;
  postcode?: string;
  state?: AustralianState;
  houseNumber?: string;
  /** For OSM this is often the metro area, e.g. "Melbourne". */
  city?: string;
  /** The address in its parts, when the source knows them exactly (a picked suggestion). */
  parts?: AddressParts;
}

/** What the user typed, used to choose between ambiguous candidates. */
export interface GeocodeHints {
  houseNumber?: string;
  suburb?: string;
  postcode?: string;
  state?: AustralianState;
}

/** Turns free-text Australian addresses into coordinates. */
export interface Geocoder {
  geocode(address: string, hints?: GeocodeHints): Promise<GeocodeResult | undefined>;
}

export interface Lga {
  code: string;
  name: string;
  state?: AustralianState;
}

/** The outline of one Local Government Area. */
export interface LgaBoundary {
  code: string;
  /** A GeoJSON `Polygon` or `MultiPolygon` in WGS84 (longitude, latitude). */
  geometry: { type: string; coordinates: unknown };
}

/** Finds the Local Government Area containing a point, and draws LGAs. */
export interface LgaResolver {
  lookup(latitude: number, longitude: number): Promise<Lga | undefined>;
  /** Simplified outlines of the given LGAs, for maps. Unknown codes are left out. */
  boundaries(codes: readonly string[]): Promise<LgaBoundary[]>;
}

/** An address offered while someone types, to pick rather than finish typing. */
export interface AddressSuggestion {
  /** The provider's id for it, to place it once picked. */
  id: string;
  /** The address as it reads, e.g. "219 Norman St, Ballarat North VIC 3350". */
  label: string;
}

/**
 * Suggests real addresses as someone types, and places the one they pick exactly. One provider
 * today (Geoscape's Predictive API); a self-hosted G-NAF index can implement the same two calls.
 */
export interface AddressSuggester {
  suggest(query: string, states?: readonly AustralianState[]): Promise<AddressSuggestion[]>;
  /** Where a suggestion is, and its parts; undefined if the provider no longer knows it. */
  place(id: string): Promise<GeocodeResult | undefined>;
}
