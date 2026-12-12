import type { BinType } from './types.js';

/**
 * Classify a council's bin label ("Green organics", "Red lid bin",
 * "FOGO", "Rubbish") into a normalised `BinType`. Adapters can pass
 * overrides for council-specific wording.
 */
const RULES: Array<[RegExp, BinType]> = [
  [/\bglass\b|purple/i, 'glass'],
  [/\bfogo\b|garden|vegetation|green[\s-]*(waste|organic|bin|lid)|organic|yard|lime/i, 'organics'],
  [/\bfood\b|caddy/i, 'food'],
  [/recycl|co-?mingled|yellow/i, 'recycling'],
  [/bulk|large\s*item|hard\s*(waste|rubbish)|kerbside\s*collection|clean-?\s?up/i, 'bulky'],
  [/general|rubbish|garbage|landfill|domestic\s*waste|household\s*waste|red|^waste$/i, 'general'],
];

export function classifyBin(label: string, overrides: Record<string, BinType> = {}): BinType {
  const key = label.trim().toLowerCase();
  for (const [k, v] of Object.entries(overrides)) if (k.toLowerCase() === key) return v;
  for (const [pattern, type] of RULES) if (pattern.test(label)) return type;
  return 'other';
}

/** Typical Australian lid colours, used when a council doesn't specify one. */
export const DEFAULT_COLOURS: Partial<Record<BinType, string>> = {
  general: 'red',
  recycling: 'yellow',
  organics: 'lime',
  glass: 'purple',
};

/** Lid colours as the API names them, as paint: the site's and the printed calendar's. */
export const LID_PAINT: Record<string, string> = {
  red: '#e03131',
  yellow: '#fcc419',
  lime: '#82c91e',
  green: '#2f9e44',
  purple: '#9c36b5',
  blue: '#228be6',
};

/** A bin's lid as paint: its council's colour, or the usual one for its type, or grey. */
export function lidPaint(bin: { type: BinType; colour?: string | undefined }): string {
  const usual = bin.type === 'food' ? 'lime' : DEFAULT_COLOURS[bin.type];
  return LID_PAINT[bin.colour ?? ''] ?? LID_PAINT[usual ?? ''] ?? '#868e96';
}
