import { titleCase } from '../../src/core/address.js';
import { LID_PAINT, lidPaint } from '../../src/core/bin-types.js';
import type { AustralianState, BinType } from '../../src/core/types.js';

/** Pure helpers for the UI: dates, bin colours and map geometry. No DOM, so they're unit tested. */

const DAY_MS = 86_400_000;

/** Whole days from `today` to `date` (both `YYYY-MM-DD`). */
export function daysUntil(date: string, today: string): number {
  return Math.round((Date.parse(date) - Date.parse(today)) / DAY_MS);
}

export function relativeDay(date: string, today: string): string {
  const days = daysUntil(date, today);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

/**
 * Format a `YYYY-MM-DD` date. It's read as UTC and printed as UTC, so the
 * calendar day never shifts with the viewer's timezone.
 */
export function formatDate(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-AU', { timeZone: 'UTC', ...options });
}

// Lid paint is shared with the server's printed calendar.
export { LID_PAINT, lidPaint };

/**
 * The site's signature: a bar split into the lid colours of some bins, as a CSS
 * background. With no bins, the four usual lids.
 */
export function lidStripe(
  bins: ReadonlyArray<{ type: BinType; colour?: string | undefined }>,
  direction = '90deg',
): string {
  const paints = bins.length
    ? bins.map(lidPaint)
    : (['general', 'recycling', 'organics', 'glass'] as const).map((type) => lidPaint({ type }));
  const step = 100 / paints.length;
  const stops = paints.map((paint, i) => `${paint} ${i * step}% ${(i + 1) * step}%`);
  return `linear-gradient(${direction}, ${stops.join(', ')})`;
}

/** Group councils by state, biggest group first. */
export function groupByState<T extends { state: AustralianState; name: string }>(
  councils: readonly T[],
): Array<[AustralianState, T[]]> {
  const groups = new Map<AustralianState, T[]>();
  for (const council of councils) {
    groups.set(council.state, [...(groups.get(council.state) ?? []), council]);
  }
  return [...groups]
    .map(([state, list]): [AustralianState, T[]] => [
      state,
      list.sort((a, b) => a.name.localeCompare(b.name)),
    ])
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}

const STATE_CODES = /^(ACT|NSW|NT|QLD|SA|TAS|VIC|WA)$/;

/** A council's address line, made readable: "4/37 Ward Street, SOUTHPORT 4215" reads "Southport". */
export const tidyAddress = (line: string) =>
  line
    .replace(/\b[A-Z][A-Z'-]+\b/g, (word) => (STATE_CODES.test(word) ? word : titleCase(word)))
    .replace(/\s+/g, ' ');
