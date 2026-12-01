import { describe, expect, it } from 'vitest';
import { ALL_COUNCILS } from '../../src/councils/index.js';
import { suburbsOf } from '../../src/councils/suburbs.js';
import { councilHomes } from '../../src/places/census.js';
import { councilFacts, stateFacts, suburbFacts } from '../../src/places/index.js';
import { nearest } from '../../src/places/nearest.js';
import { listsRefundPoints } from '../../src/places/refund-points.js';
import { wasteStats } from '../../src/places/waste-stats.js';

const council = (id: string) => {
  const found = ALL_COUNCILS.find((c) => c.id === id);
  if (!found) throw new Error(`No council ${id}`);
  return found;
};

describe('nearest', () => {
  it('sorts by distance and keeps the closest', () => {
    const places = [
      { name: 'far', latitude: -27, longitude: 153 },
      { name: 'near', latitude: -27.47, longitude: 153.02 },
    ];
    const [first, ...rest] = nearest(places, { latitude: -27.47, longitude: 153.03 }, 1);
    expect(first?.name).toBe('near');
    expect(first?.km).toBeLessThan(2);
    expect(rest).toEqual([]);
  });
});

describe('a place’s facts', () => {
  it('gives a suburb its nearest tips and refund points, nearest first', () => {
    const brisbane = council('qld/brisbane');
    const suburb = suburbsOf(brisbane.id).find((s) => s.name === 'Fortitude Valley');
    if (!suburb) throw new Error('No Fortitude Valley');
    const facts = suburbFacts(brisbane, suburb);
    const km = facts.refunds.points.map((point) => point.km ?? 0);
    expect(km).toEqual([...km].sort((a, b) => a - b));
    expect(facts.refunds.points).toHaveLength(3);
    expect(facts.facilities?.some((f) => f.kind === 'tip')).toBe(true);
    expect(facts.homes?.apartments).toBeGreaterThan(50);
  });

  it("lists no Victorian refund points, whose scheme doesn't allow it, but links its finder", () => {
    expect(listsRefundPoints('VIC')).toBe(false);
    const facts = councilFacts(council('vic/merri-bek'));
    expect(facts.refunds.points).toEqual([]);
    expect(facts.refunds.finder).toMatch(/^https:\/\/cdsvic\.org\.au/);
  });

  it('has waste figures only where a state publishes them by council', () => {
    const sydney = wasteStats('nsw/sydney', 'NSW');
    expect(sydney?.perPerson).toBeGreaterThan(50);
    expect(sydney?.recycled).toBeGreaterThan(0);
    expect(sydney?.recycled).toBeLessThanOrEqual(100);
    expect(wasteStats('vic/merri-bek', 'VIC')?.year).toBe('2023–24');
    expect(wasteStats('qld/brisbane', 'QLD')).toBeUndefined();
  });

  it('knows every council’s homes from the Census', () => {
    for (const c of ALL_COUNCILS) expect(councilHomes(c.id), c.id).toBeDefined();
  });

  it('gives a state its scheme and rules', () => {
    const facts = stateFacts('NSW');
    expect(facts.state?.scheme.name).toBe('Return and Earn');
    expect(facts.refunds.total).toBeGreaterThan(500);
  });
});
