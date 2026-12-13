import { describe, expect, it } from 'vitest';
import { councilAnswer, searchItems } from '../../src/content/item-search.js';
import { ITEMS } from '../../src/content/items.js';
import type { CouncilBin } from '../../src/councils/bins.js';

const item = (slug: string) => ITEMS.find((i) => i.slug === slug)!;
const bin = (type: CouncilBin['type'], name: string, colour?: string): CouncilBin => ({
  type,
  name,
  frequency: 'weekly',
  ...(colour ? { colour } : {}),
});

describe('which bin search', () => {
  it('finds items by name, alias and plural', () => {
    expect(searchItems('pizza box')[0]?.slug).toBe('pizza-boxes');
    expect(searchItems('styrofoam')[0]?.slug).toBe('polystyrene');
    expect(searchItems('Batteries')[0]?.slug).toBe('batteries');
    expect(searchItems('tin foil')[0]?.slug).toBe('aluminium-foil');
    expect(searchItems('glasses')[0]?.slug).toBe('spectacles');
    expect(searchItems('nappy')[0]?.slug).toBe('nappies');
    // Not "bon bons": only some endings make a plural.
    expect(searchItems('bones').map((item) => item.slug)).toEqual(['meat-and-bones']);
    expect(searchItems('xmas tree')[0]?.slug).toBe('christmas-trees');
    expect(searchItems('xyzzy')).toEqual([]);
  });

  it("answers from a council's own bins, only where the rule is plain", () => {
    const fogo = [bin('general', 'Rubbish', 'red'), bin('organics', 'FOGO', 'lime')];
    const garden = [bin('general', 'Rubbish', 'red'), bin('organics', 'Garden waste', 'green')];
    expect(councilAnswer(item('food-scraps'), fogo).bin?.name).toBe('FOGO');
    // A garden-only green bin doesn't take food: general waste.
    expect(councilAnswer(item('food-scraps'), garden)).toMatchObject({ bin: { name: 'Rubbish' } });
    expect(councilAnswer(item('garden-waste'), garden).bin?.name).toBe('Garden waste');
    expect(councilAnswer(item('garden-waste'), [bin('general', 'Rubbish')]).bin).toBeNull();
    const glass = [bin('recycling', 'Recycling', 'yellow'), bin('glass', 'Glass', 'purple')];
    expect(councilAnswer(item('glass-bottles-and-jars'), glass).bin?.name).toBe('Glass');
    expect(councilAnswer(item('glass-bottles-and-jars'), glass.slice(0, 1)).bin?.name).toBe(
      'Recycling',
    );
    expect(councilAnswer(item('batteries'), glass).bin).toBeNull();
  });
});
