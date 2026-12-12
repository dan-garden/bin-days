import { z } from 'zod';
import { escapeHtml } from '../content/markdown.js';
import { lidPaint } from '../core/bin-types.js';
import { toLocalDate } from '../core/date.js';
import { holidayWords } from '../core/holidays.js';
import type { BinType } from '../core/types.js';
import { addressPath } from '../councils/names.js';
import type { BinDaysResult } from '../service.js';
import { CollectionsQuery } from './openapi.js';

/**
 * A printable bin calendar for one address (`/print?address=…`): months to stick on the fridge,
 * or a plain list of dates. Plain HTML and CSS, so the browser prints it or saves it as a PDF; the
 * options form at the top is left off the printout.
 */

export const PRINT_MONTHS = [1, 3, 6, 12] as const;

export const PrintQuery = z.object({
  address: CollectionsQuery.shape.address,
  months: z.coerce
    .number()
    .refine((n) => (PRINT_MONTHS as readonly number[]).includes(n), 'months must be 1, 3, 6 or 12')
    .default(12),
  /** The first month, `YYYY-MM`; this month if left out. */
  start: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'start must be YYYY-MM')
    .optional(),
  layout: z.enum(['months', 'list']).default('months'),
  ink: z.enum(['colour', 'saver']).default('colour'),
  week: z.enum(['monday', 'sunday']).default('monday'),
  paper: z.enum(['a4', 'letter']).default('a4'),
  title: z.string().trim().max(60).optional(),
});
export type PrintOptions = z.infer<typeof PrintQuery>;

/** The first and last day the calendar covers, as `YYYY-MM-DD`. */
export function printRange(
  { start, months }: Pick<PrintOptions, 'start' | 'months'>,
  today: string,
) {
  const [year, month] = (start ?? today.slice(0, 7)).split('-').map(Number) as [number, number];
  const last = new Date(Date.UTC(year, month - 1 + months, 0));
  return {
    from: toLocalDate(`${year}-${String(month).padStart(2, '0')}-01`),
    to: toLocalDate(last.toISOString().slice(0, 10)),
  };
}

/** A letter for each kind of bin, so a calendar still reads in black and white. */
const LETTER: Record<BinType, string> = {
  general: 'G',
  recycling: 'R',
  organics: 'O',
  food: 'F',
  glass: 'Gl',
  bulky: 'B',
  other: '•',
};

const MONTH = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 1)).toLocaleDateString('en-AU', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  });
const LONG_DATE = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-AU', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

type Day = BinDaysResult['days'][number];
type Bin = Day['bins'][number];

const mark = (bin: Pick<Bin, 'type' | 'colour'> & { confidence?: Bin['confidence'] }) =>
  `<i class="bin${bin.confidence === 'projected' ? ' est' : ''}" style="--lid:${lidPaint(bin)}">${LETTER[bin.type]}</i>`;

function monthGrid(
  year: number,
  month: number,
  days: Map<string, Day>,
  week: PrintOptions['week'],
) {
  const first = new Date(Date.UTC(year, month, 1));
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  // Blank cells before the 1st, counting from the chosen first day of the week.
  const offset = (first.getUTCDay() + (week === 'monday' ? 6 : 0)) % 7;
  const heads = week === 'monday' ? 'MTWTFSS' : 'SMTWTFS';
  const cells = [
    ...Array.from({ length: offset }, () => '<td></td>'),
    ...Array.from({ length: count }, (_, i) => {
      const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
      const day = days.get(date);
      const bins = day?.bins ?? [];
      const holiday = day?.holiday?.status === 'check' && holidayWords(day.holiday, day.date).label;
      const cls = [bins.length && 'on', holiday && 'hol'].filter(Boolean).join(' ');
      return `<td${cls ? ` class="${cls}"` : ''}${holiday ? ` title="${escapeHtml(holiday)}"` : ''}><b>${i + 1}</b>${bins.map(mark).join('')}</td>`;
    }),
  ];
  const rows = Array.from(
    { length: Math.ceil(cells.length / 7) },
    (_, r) => `<tr>${cells.slice(r * 7, r * 7 + 7).join('')}</tr>`,
  ).join('');
  return `<section class="month"><h2>${MONTH(year, month)}</h2><table><thead><tr>${[...heads]
    .map((d) => `<th>${d}</th>`)
    .join('')}</tr></thead><tbody>${rows}</tbody></table></section>`;
}

/** The options, as a form that reloads the page with them; not printed. */
function controls(options: PrintOptions, address: string) {
  const select = (name: string, label: string, choices: Array<[string, string]>, value: string) =>
    `<label>${label} <select name="${name}">${choices
      .map(([v, text]) => `<option value="${v}"${v === value ? ' selected' : ''}>${text}</option>`)
      .join('')}</select></label>`;
  return `<form class="controls" method="get" action="/print">
<input type="hidden" name="address" value="${escapeHtml(address)}">
${select(
  'months',
  'Months',
  PRINT_MONTHS.map((n) => [String(n), n === 1 ? '1 month' : `${n} months`]),
  String(options.months),
)}
<label>Starting <input type="month" name="start" value="${escapeHtml(options.start ?? '')}"></label>
${select(
  'layout',
  'Layout',
  [
    ['months', 'Calendar'],
    ['list', 'List of dates'],
  ],
  options.layout,
)}
${select(
  'ink',
  'Ink',
  [
    ['colour', 'Colour'],
    ['saver', 'Ink saver'],
  ],
  options.ink,
)}
${select(
  'week',
  'Weeks start',
  [
    ['monday', 'Monday'],
    ['sunday', 'Sunday'],
  ],
  options.week,
)}
${select(
  'paper',
  'Paper',
  [
    ['a4', 'A4'],
    ['letter', 'US Letter'],
  ],
  options.paper,
)}
<label>Title <input name="title" maxlength="60" placeholder="Bin calendar" value="${escapeHtml(options.title ?? '')}"></label>
<button type="submit">Update</button> <button type="button" onclick="print()">Print or save as PDF</button>
</form>`;
}

export function printCalendarHtml(
  result: BinDaysResult,
  options: PrintOptions,
  range: { from: string; to: string },
  origin: string,
): string {
  const days = new Map(result.days.map((day) => [day.date, day]));
  const [startYear, startMonth] = range.from.split('-').map(Number) as [number, number];
  const months = Array.from({ length: options.months }, (_, i) => {
    const date = new Date(Date.UTC(startYear, startMonth - 1 + i, 1));
    return [date.getUTCFullYear(), date.getUTCMonth()] as const;
  });
  const estimated = result.days.some((day) =>
    day.bins.some((bin) => bin.confidence === 'projected'),
  );
  const holidays = result.days.some((day) => day.holiday?.status === 'check');
  const legend = result.services
    .map((service) => `<li>${mark(service)} ${escapeHtml(service.name)}</li>`)
    .join('');
  const body =
    options.layout === 'list'
      ? `<ol class="list">${result.days
          .map(
            (day) =>
              `<li><span>${LONG_DATE(day.date)}</span> ${day.bins
                .map((bin) => `${mark(bin)} ${escapeHtml(bin.name)}`)
                .join(
                  ' ',
                )}${day.holiday && day.holiday.status !== 'normal' ? ` <em class="hol-note">${escapeHtml(holidayWords(day.holiday, day.date).label)}</em>` : ''}</li>`,
          )
          .join('')}</ol>`
      : `<div class="months m${options.months}">${months
          .map(([year, month]) => monthGrid(year, month, days, options.week))
          .join('')}</div>`;
  const link = origin + addressPath(result.address.input);
  return `<!doctype html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(options.title || 'Bin calendar')}: ${escapeHtml(result.address.matched)}</title>
<style>
@page { size: ${options.paper === 'letter' ? 'letter' : 'A4'} portrait; margin: 10mm; }
* { box-sizing: border-box; }
body { margin: 0 auto; max-width: 190mm; padding: 6mm 0; font: 10pt/1.3 system-ui, sans-serif; color: #1d1a24; background: #fff;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; }
header { display: flex; justify-content: space-between; gap: 6mm; align-items: flex-start; border-top: 2mm solid; border-image: linear-gradient(90deg,#e03131 0 25%,#fcc419 0 50%,#82c91e 0 75%,#9c36b5 0) 1; padding-top: 3mm; }
h1 { margin: 0; font-size: 18pt; }
header p { margin: 1mm 0 0; color: #555; }
.legend { list-style: none; margin: 0; padding: 0; display: grid; gap: 1mm; font-size: 9pt; }
.bin { display: inline-grid; place-items: center; width: 3.5mm; height: 3.5mm; margin: 0 0.15mm 0 0; border-radius: 50%; font: 700 5.2pt/1 system-ui, sans-serif; font-style: normal; vertical-align: middle;
  background: var(--lid); color: #fff; border: 0.3mm solid var(--lid); }
.bin.est { border-style: dashed; border-color: #1d1a24; }
.legend .bin { width: 4.5mm; height: 4.5mm; font-size: 6.5pt; }
.ink-saver .bin { background: #fff; color: #1d1a24; border-color: #1d1a24; }
.months { display: grid; gap: 3mm 4mm; margin-top: 3mm; }
.m1 { grid-template-columns: 1fr; } .m3 { grid-template-columns: 1fr; } .m6 { grid-template-columns: 1fr 1fr; } .m12 { grid-template-columns: 1fr 1fr 1fr; }
.month { break-inside: avoid; }
.month h2 { margin: 0 0 1mm; font-size: 11pt; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
th { font-size: 7pt; color: #777; font-weight: 600; }
td { height: var(--cell, 8mm); vertical-align: top; border: 0.2mm solid #ddd; padding: 0.3mm; font-size: 6.5pt; white-space: nowrap; overflow: hidden; }
td b { display: block; font-weight: 500; color: #777; line-height: 1.1; }
td.on { background: #fafaf7; }
td.hol { background: #fff3d6; border-color: #e8a33d; }
.hol-key { background: #fff3d6; border: 0.3mm solid #e8a33d; border-radius: 0.6mm; }
.hol-note { font-style: normal; color: #9a5b00; font-weight: 600; }
.m1 td { --cell: 30mm; font-size: 10pt; } .m1 .bin { width: 8mm; height: 8mm; font-size: 10pt; }
.m3 td { --cell: 13mm; } .m3 .bin { width: 6mm; height: 6mm; font-size: 8pt; }
.m6 td { --cell: 12mm; }
.list { columns: 2; column-gap: 8mm; padding: 0; margin: 4mm 0 0; list-style: none; }
.list li { break-inside: avoid; padding: 0.8mm 0; border-bottom: 0.2mm solid #eee; }
.list span { display: inline-block; width: 24mm; font-weight: 600; }
footer { margin-top: 4mm; font-size: 8pt; color: #555; }
.controls { display: flex; flex-wrap: wrap; gap: 2mm 4mm; align-items: center; margin: 0 0 4mm; padding: 3mm; border-radius: 2mm; background: #f2f1ec; font-size: 10pt; }
.controls button { font: inherit; padding: 1mm 3mm; }
@media print { .controls { display: none; } body { padding: 0; } }
@media screen and (max-width: 600px) { body { padding: 4mm; } .m12, .m6 { grid-template-columns: 1fr; } .list { columns: 1; } header { flex-direction: column; } }
</style></head>
<body class="${options.ink === 'saver' ? 'ink-saver' : ''}">
${controls(options, result.address.input)}
<header><div><h1>${escapeHtml(options.title || 'Bin calendar')}</h1>
<p>${escapeHtml(result.address.matched)} · ${escapeHtml(result.council.name)}</p></div>
<ul class="legend">${legend}${estimated ? '<li><i class="bin est" style="--lid:#adb5bd"></i> Estimated: a public holiday may move it</li>' : ''}${holidays ? '<li><i class="bin hol-key"></i> Public holiday week: check with your council</li>' : ''}</ul></header>
${body}
<footer>Bin days from ${escapeHtml(result.council.name)}'s collection calendar, by Bin Days, printed ${LONG_DATE(result.today)} ${result.today.slice(0, 4)}. Days can change around public holidays: check the latest at ${escapeHtml(link)}</footer>
</body></html>`;
}

/** When the calendar can't be made, e.g. the address isn't found: what went wrong, and a way back. */
export const printErrorHtml = (message: string) => `<!doctype html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Bin calendar</title>
<style>body { max-width: 34rem; margin: 3rem auto; padding: 0 1rem; font: 1rem/1.5 system-ui, sans-serif; }</style></head>
<body><h1>Couldn't make that calendar</h1><p>${escapeHtml(message)}</p><p><a href="/">Look up an address on Bin Days</a></p></body></html>`;
