import { distanceKm } from '../geo/bounds.js';

/** Somewhere on the map. */
export interface Located {
  latitude: number;
  longitude: number;
}

/** The `count` places closest to a point, nearest first, each with its distance in kilometres. */
export function nearest<T extends Located>(
  places: readonly T[],
  from: Located,
  count: number,
): Array<T & { km: number }> {
  return places
    .map((place) => ({
      ...place,
      km: distanceKm([from.longitude, from.latitude], [place.longitude, place.latitude]),
    }))
    .sort((a, b) => a.km - b.km)
    .slice(0, count);
}
