import { z } from 'zod';
import { expandStreetType, normaliseState } from '../core/address.js';
import { getJson, type HttpClient } from '../core/http.js';
import type { AddressParts, AustralianState } from '../core/types.js';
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
      street_name: z.string().nullish(),
      street_type: z.string().nullish(),
      complex_unit_identifier: z.string().nullish(),
    }),
  }),
});

/** Words that start a unit's part of an address, which stays in a suggestion. */
const UNIT = '(?:UNIT|SUITE|SHOP|FLAT|APARTMENT|APT|VILLA|TOWNHOUSE|LOT)';
/** A building name or level before the number ("COURTNEY GARDENS 37 WARD ST", "LEVEL 2 1 CAVILL AV"). */
const BUILDING = new RegExp(`^(?:(?!${UNIT}\\b)[A-Z'&.-]+\\s+)+(?=(?:${UNIT}\\s+)?\\d)`);
const LEVEL = /\b(?:LEVEL|FLOOR)\s+\w+\s+/g;

/**
 * A suggestion as people would type it, without a building name or level in front, which
 * councils' lookups don't expect: "37 Ward St, Southport QLD 4215", "Suite 3 1 Cavill Av, …".
 */
export const suggestionLabel = (address: string) =>
  tidyAddress(address.replace(LEVEL, '').replace(BUILDING, ''));

/** Geoscape writes addresses in capitals: "219 NORMAN ST, BALLARAT NORTH VIC 3350". */
const STATES = /^(ACT|NSW|NT|QLD|SA|TAS|VIC|WA)$/;
export const tidyAddress = (text: string) =>
  text
    .toLowerCase()
    .replace(/\b[a-z][a-z']*/g, (word) =>
      STATES.test(word.toUpperCase()) ? word.toUpperCase() : word[0]?.toUpperCase() + word.slice(1),
    );

type Properties = z.infer<typeof Details>['address']['properties'];

/** The address in its parts, from Geoscape's own fields rather than parsing its text. */
function partsOf(p: Properties, state?: AustralianState): AddressParts {
  const streetName = p.street_name ? tidyAddress(p.street_name) : undefined;
  const streetType = p.street_type
    ? (expandStreetType(p.street_type) ?? tidyAddress(p.street_type))
    : undefined;
  const street = [streetName, streetType].filter(Boolean).join(' ');
  return {
    ...(p.complex_unit_identifier ? { unit: p.complex_unit_identifier } : {}),
    ...(p.street_number_1 ? { houseNumber: p.street_number_1 } : {}),
    ...(street ? { street } : {}),
    ...(streetName ? { streetName } : {}),
    ...(streetType ? { streetType } : {}),
    ...(p.locality_name ? { suburb: tidyAddress(p.locality_name) } : {}),
    ...(state ? { state } : {}),
    ...(p.postcode ? { postcode: p.postcode } : {}),
  };
}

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
      // Without building names, two suggestions can read the same; offer it once.
      const labels = new Set<string>();
      return suggest.flatMap(({ id, address }): AddressSuggestion[] => {
        const label = suggestionLabel(address);
        if (labels.has(label)) return [];
        labels.add(label);
        return [{ id, label }];
      });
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
        parts: partsOf(p, state),
      };
      return result;
    },
  };
}
