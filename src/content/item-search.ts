import { lidPaint } from '../core/bin-types.js';
import type { CouncilBin } from '../councils/bins.js';
import { takesFood } from '../councils/stats.js';
import { ITEMS, type Item, itemPath } from './items.js';

/**
 * "Which bin does it go in?" as a search: find items by what people type, and say which of a
 * council's own bins each one goes in. Shared by the API, the MCP tool and the pages.
 */

/** Lower case, without accents or punctuation. */
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const words = (text: string) =>
  plain(text)
    .split(' ')
    .filter(Boolean)
    // "boxes" finds "box", "batteries" "battery", "bones" "bone": crude, but it's what people type.
    .map((word) => word.replace(/ies$/, 'y').replace(/(?<=s|x|z|ch|sh)es$|(?<!s)s$/, ''));

/**
 * How well an item matches: exactly as typed, then its name starting with it, then the same once
 * plurals are dropped ("glass" is the start of "glass bottles" before it's "glasses"), then every
 * word, then any word; 0 for no match.
 */
function score(item: Item, typed: string): number {
  const query = words(typed);
  const phrase = query.join(' ');
  let best = 0;
  for (const name of [item.name, ...(item.aliases ?? []), item.slug.replaceAll('-', ' ')]) {
    const stems = words(name);
    const text = stems.join(' ');
    if (plain(name) === plain(typed)) best = Math.max(best, 100);
    else if (text.startsWith(phrase)) best = Math.max(best, text === phrase ? 70 : 80);
    else if (query.every((word) => stems.some((w) => w.startsWith(word))))
      best = Math.max(best, 60 - stems.length);
    else if (query.some((word) => word.length > 2 && stems.includes(word)))
      best = Math.max(best, 20);
  }
  return best;
}

/** Items matching what someone typed, best first; every item when nothing is typed. */
export function searchItems(query: string, limit = 10, items: readonly Item[] = ITEMS): Item[] {
  if (!words(query).length) return items.slice(0, limit);
  return items
    .map((item) => ({ item, score: score(item, query) }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map((match) => match.item);
}

/** Which of a council's usual bins an item goes in, as the council names and colours it. */
export interface CouncilAnswer {
  /** The council's own bin, or none: a drop-off, or a bin the council doesn't collect. */
  bin: { name: string; colour: string } | null;
  /** Said when the answer turns on the council's bins. */
  note?: string;
}

const own = (bin: CouncilBin) => ({ name: bin.name, colour: lidPaint(bin) });

/**
 * The item's answer for a council's usual bins (`binsOf`). Only the general rules the item pages
 * already state are applied: food goes in a bin that takes food, else general waste; garden waste
 * in a garden bin; glass in a glass-only bin. Anything else is the item's usual bin.
 */
export function councilAnswer(item: Item, bins: readonly CouncilBin[]): CouncilAnswer {
  const of = (type: CouncilBin['type']) => bins.find((bin) => bin.type === type);
  const general = of('general');
  if (item.glass && of('glass'))
    return {
      bin: own(of('glass')!),
      note: 'Your council has a glass-only bin, so glass goes in it.',
    };
  if (item.organics === 'food') {
    const food = bins.find(takesFood);
    if (food) return { bin: own(food) };
    return {
      bin: general ? own(general) : null,
      note: "Your council's green bin doesn't take food (or it has none), so food scraps go in general waste, or a home compost.",
    };
  }
  if (item.organics === 'garden') {
    const garden = of('organics');
    if (garden) return { bin: own(garden) };
    return {
      bin: null,
      note: "We don't know of a garden bin from your council: many offer one you can sign up for. Otherwise take garden waste to a green waste drop-off, or compost it.",
    };
  }
  if (item.bin === 'none') return { bin: null };
  const usual = of(
    item.bin === 'glass' ? 'glass' : item.bin === 'organics' ? 'organics' : item.bin,
  );
  return { bin: usual ? own(usual) : null };
}

/** An item as the API and MCP tool give it, with the council's answer when one was asked for. */
export const itemResult = (item: Item, origin: string, bins?: readonly CouncilBin[]) => ({
  slug: item.slug,
  name: item.name,
  bin: item.bin,
  answer: item.answer,
  ...(item.varies ? { varies: item.varies } : {}),
  ...(item.dropOff ? { dropOff: item.dropOff } : {}),
  url: origin + itemPath(item),
  ...(bins ? { council: councilAnswer(item, bins) } : {}),
});

/** The items a council or suburb page answers with that council's bins: the most searched. */
const PLACE_ITEMS = [
  'food-scraps',
  'garden-waste',
  'pizza-boxes',
  'glass-bottles-and-jars',
  'soft-plastics',
  'coffee-cups',
  'nappies',
  'batteries',
];

/** "Which bin?" for a place's page: common items, each with the council's own bin. */
export const placeItems = (bins: readonly CouncilBin[]) =>
  PLACE_ITEMS.flatMap((slug) => ITEMS.find((item) => item.slug === slug) ?? []).map((item) => ({
    name: item.name,
    path: itemPath(item),
    ...councilAnswer(item, bins),
  }));
