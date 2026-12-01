import { z } from 'zod';
import { normaliseState } from '../core/address.js';
import { getJson, type HttpClient } from '../core/http.js';
import type { AddressSuggester, AddressSuggestion, GeocodeResult } from './types.js';

/**
 * Address suggestions from Geoscape's Predictive API: every Australian address, from G-NAF.
 * Needs a Geoscape Hub key (GEOSCAPE_API_KEY). The free plan gives 5,000 credits a month: a
 * suggestion costs 0.1 and placing a picked address 1.
 * https://api-docs.geoscape.com.au/apis/predictive
 *
 * Geoscape's terms (General Terms of Use, cl. 17.2(d)) forbid caching responses to serve more
 * than one person from a single call, so nothing here is cached on the server.
 */
const BASE = 'https://api.psma.com.au/v1/predictive/address';

const Suggestions = z.object({
  suggest: z.array(z.object({ id: z.string(), address: z.string() })).default([]),
});

const Details = z.object({
  address: z.object({
    // GeoJSON order, [longitude, latitude], in GDA94; within a couple of metres of WGS84.
    geometry: z.object({ coordinates: z.tuple([z.number(), z.number()]) }),
    properties: z.object({
      formatted_address: z.string(),
      locality_name: z.string().nullish(),
      state_territory: z.string().nullish(),
      postcode: z.string().nullish(),
      street_number_1: z.string().nullish(),
    }),
  }),
});

/** Geoscape writes addresses in capitals: "219 NORMAN ST, BALLARAT NORTH VIC 3350". */
const STATES = /^(ACT|NSW|NT|QLD|SA|TAS|VIC|WA)$/;
export const tidyAddress = (text: string) =>
  text
    .toLowerCase()
    .replace(/\b[a-z][a-z']*/g, (word) =>
      STATES.test(word.toUpperCase()) ? word.toUpperCase() : word[0]?.toUpperCase() + word.slice(1),
    );

export function createGeoscapeSuggester(http: HttpClient, apiKey: string): AddressSuggester {
  const headers = { authorization: apiKey, accept: 'application/json' };
  return {
    async suggest(query, states) {
      const text = query.trim().slice(0, 50);
      if (text.length < 3) return [];
      const url = new URL(BASE);
      url.search = new URLSearchParams({
        query: text,
        maxNumberOfResults: '6',
        dataset: 'gnaf',
        addressType: 'physical',
        excludeAliases: 'true',
        ...(states?.length ? { stateTerritory: states.join(',') } : {}),
      }).toString();
      const { suggest } = Suggestions.parse(await getJson(http, url, { headers }));
      return suggest.map(
        ({ id, address }): AddressSuggestion => ({ id, label: tidyAddress(address) }),
      );
    },

    async place(id) {
      if (!/^[A-Za-z0-9_-]{3,28}$/.test(id)) return undefined;
      const { address } = Details.parse(
        await getJson(http, `${BASE}/${encodeURIComponent(id)}`, { headers }),
      );
      const { coordinates, properties: p } = {
        ...address.geometry,
        properties: address.properties,
      };
      const state = normaliseState(p.state_territory ?? undefined);
      const result: GeocodeResult = {
        longitude: coordinates[0],
        latitude: coordinates[1],
        formatted: tidyAddress(p.formatted_address),
        ...(p.locality_name ? { suburb: tidyAddress(p.locality_name) } : {}),
        ...(p.postcode ? { postcode: p.postcode } : {}),
        ...(state ? { state } : {}),
        ...(p.street_number_1 ? { houseNumber: p.street_number_1 } : {}),
      };
      return result;
    },
  };
}
