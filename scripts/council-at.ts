/** For the build scripts: which supported council's area a point is in, from the council boundaries. */
import { createServiceFromEnv } from '../src/config.js';
import { type Area, areaContains } from '../src/geo/contains.js';

const coverage = await createServiceFromEnv().coverage();

export const councilAt = (state: string, latitude: number, longitude: number): string | undefined =>
  coverage.features.find(
    (area) =>
      area.properties.state === state &&
      areaContains(area.geometry as Area, { latitude, longitude }),
  )?.properties.council;
