import { describe, expect, it } from 'vitest';
import { createGeoscapeSuggester, suggestionLabel, tidyAddress } from '../../src/geo/geoscape.js';
import { fakeHttp, json } from '../helpers.js';

describe('Geoscape address suggestions', () => {
  const http = fakeHttp((url, init) => {
    expect(new Headers(init?.headers).get('authorization')).toBe('test-key');
    if (url.pathname === '/v1/predictive/address')
      return json({
        suggest: [
          { address: '219 NORMAN ST, BALLARAT NORTH VIC 3350', id: 'GAVIC423834288', rank: 0 },
          // The same address under a building's name reads the same once that's left off.
          { address: 'NORMAN HOUSE 219 NORMAN ST, BALLARAT NORTH VIC 3350', id: 'GAVIC1', rank: 1 },
        ],
      });
    if (url.pathname === '/v1/predictive/address/GAVIC423834288')
      return json({
        address: {
          geometry: { coordinates: [143.86, -37.54], type: 'Point' },
          id: 'GAVIC423834288',
          properties: {
            formatted_address: '219 NORMAN ST, BALLARAT NORTH VIC 3350',
            locality_name: 'BALLARAT NORTH',
            state_territory: 'VIC',
            postcode: '3350',
            street_number_1: '219',
            street_name: 'NORMAN',
            street_type: 'STREET',
            complex_unit_identifier: null,
          },
          type: 'Feature',
        },
      });
    return undefined;
  });
  const suggester = createGeoscapeSuggester(http, 'test-key');

  it('suggests addresses in the states asked for, tidied, each once', async () => {
    expect(await suggester.suggest('219 Norman St Ball', ['VIC', 'NSW'])).toEqual([
      { id: 'GAVIC423834288', label: '219 Norman St, Ballarat North VIC 3350' },
    ]);
    const asked = http.calls.at(-1);
    expect(asked?.searchParams.get('query')).toBe('219 Norman St Ball');
    expect(asked?.searchParams.get('stateTerritory')).toBe('VIC,NSW');
  });

  it("doesn't call for fewer than three characters", async () => {
    const before = http.calls.length;
    expect(await suggester.suggest('21')).toEqual([]);
    expect(http.calls.length).toBe(before);
  });

  it('places a picked address at its coordinates, in its parts', async () => {
    expect(await suggester.place('GAVIC423834288')).toEqual({
      latitude: -37.54,
      longitude: 143.86,
      formatted: '219 Norman St, Ballarat North VIC 3350',
      suburb: 'Ballarat North',
      postcode: '3350',
      state: 'VIC',
      houseNumber: '219',
      parts: {
        houseNumber: '219',
        street: 'Norman Street',
        streetName: 'Norman',
        streetType: 'Street',
        suburb: 'Ballarat North',
        state: 'VIC',
        postcode: '3350',
      },
    });
    expect(await suggester.place('not an id!')).toBeUndefined();
  });

  it('leaves building names and levels off suggestions, keeping units', () => {
    expect(suggestionLabel('COURTNEY GARDENS 37 WARD ST, SOUTHPORT QLD 4215')).toBe(
      '37 Ward St, Southport QLD 4215',
    );
    expect(suggestionLabel('SUITE 3 LEVEL 2 1 CAVILL AV, SURFERS PARADISE QLD 4217')).toBe(
      'Suite 3 1 Cavill Av, Surfers Paradise QLD 4217',
    );
    expect(suggestionLabel('UNIT 1 37 WARD ST, SOUTHPORT QLD 4215')).toBe(
      'Unit 1 37 Ward St, Southport QLD 4215',
    );
  });

  it('writes addresses the way people do', () => {
    expect(tidyAddress("UNIT 2, 14 O'CONNELL ST, NORTH ADELAIDE SA 5006")).toBe(
      "Unit 2, 14 O'connell St, North Adelaide SA 5006",
    );
  });
});
