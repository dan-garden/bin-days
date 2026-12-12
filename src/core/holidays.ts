import { addDays, weekdayIndex } from './date.js';
import type { AustralianState, LocalDate } from './types.js';

/**
 * Public holidays, from each state's official list, for flagging calculated bin days a holiday
 * may move. Part-day holidays (Christmas Eve and New Year's Eve evenings) are left out: bins go
 * out in the morning. Holidays kept to part of a state (e.g. Melbourne Cup, show days) are left
 * out too, since we can't tell which councils they cover.
 *
 * Keep this current: add each year's dates once the states publish them, from the sources below.
 */
export interface PublicHoliday {
  date: LocalDate;
  name: string;
  states: readonly AustralianState[];
}

const d = (date: string) => date as LocalDate;

/**
 * Checked 2026-12-12 against each state's official page:
 * NSW https://www.nsw.gov.au/about-nsw/public-holidays
 * VIC https://business.vic.gov.au/business-information/public-holidays
 * QLD https://www.qld.gov.au/recreation/travel/holidays/public
 * SA  https://www.safework.sa.gov.au/resources/public-holidays
 * WA  https://www.wa.gov.au/service/employment/workplace-arrangements/public-holidays-western-australia
 * TAS https://worksafe.tas.gov.au/topics/laws-and-compliance/public-holidays
 * ACT https://www.act.gov.au/living-in-the-act/public-holidays-school-terms-and-daylight-saving
 * NT  https://nt.gov.au/employ/for-employees-in-nt/nt-public-holidays
 * Not yet announced for 2027: Victoria's AFL Grand Final Friday. Melbourne Cup and WA's King's
 * Birthday are kept although some regional areas swap them for another day.
 */
export const HOLIDAYS: readonly PublicHoliday[] = [
  {
    date: d('2026-12-25'),
    name: 'Christmas Day',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
  },
  { date: d('2026-12-26'), name: 'Boxing Day', states: ['ACT', 'NSW', 'NT', 'QLD', 'VIC', 'WA'] },
  { date: d('2026-12-26'), name: 'Proclamation Day', states: ['SA'] },
  {
    date: d('2026-12-28'),
    name: 'Boxing Day holiday',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'TAS', 'VIC', 'WA'],
  },
  { date: d('2026-12-28'), name: 'Proclamation Day holiday', states: ['SA'] },
  {
    date: d('2027-01-01'),
    name: "New Year's Day",
    states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
  },
  {
    date: d('2027-01-26'),
    name: 'Australia Day',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
  },
  { date: d('2027-03-01'), name: 'Labour Day', states: ['WA'] },
  { date: d('2027-03-08'), name: 'Adelaide Cup Day', states: ['SA'] },
  { date: d('2027-03-08'), name: 'Canberra Day', states: ['ACT'] },
  { date: d('2027-03-08'), name: 'Eight Hours Day', states: ['TAS'] },
  { date: d('2027-03-08'), name: 'Labour Day', states: ['VIC'] },
  {
    date: d('2027-03-26'),
    name: 'Good Friday',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
  },
  {
    date: d('2027-03-27'),
    name: 'Easter Saturday',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'VIC'],
  },
  {
    date: d('2027-03-28'),
    name: 'Easter Sunday',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
  },
  {
    date: d('2027-03-29'),
    name: 'Easter Monday',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
  },
  { date: d('2027-04-25'), name: 'Anzac Day', states: ['ACT', 'NSW', 'SA', 'TAS', 'VIC', 'WA'] },
  { date: d('2027-04-26'), name: 'Anzac Day holiday', states: ['ACT', 'NSW', 'NT', 'QLD', 'WA'] },
  { date: d('2027-05-03'), name: 'Labour Day', states: ['QLD'] },
  { date: d('2027-05-03'), name: 'May Day', states: ['NT'] },
  { date: d('2027-05-31'), name: 'Reconciliation Day', states: ['ACT'] },
  { date: d('2027-06-07'), name: 'Western Australia Day', states: ['WA'] },
  {
    date: d('2027-06-14'),
    name: "King's Birthday",
    states: ['ACT', 'NSW', 'NT', 'SA', 'TAS', 'VIC'],
  },
  { date: d('2027-08-02'), name: 'Picnic Day', states: ['NT'] },
  { date: d('2027-09-27'), name: "King's Birthday", states: ['WA'] },
  { date: d('2027-10-04'), name: "King's Birthday", states: ['QLD'] },
  { date: d('2027-10-04'), name: 'Labour Day', states: ['ACT', 'NSW', 'SA'] },
  { date: d('2027-11-02'), name: 'Melbourne Cup', states: ['VIC'] },
  {
    date: d('2027-12-25'),
    name: 'Christmas Day',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
  },
  { date: d('2027-12-26'), name: 'Boxing Day', states: ['ACT', 'NSW', 'NT', 'QLD', 'VIC', 'WA'] },
  { date: d('2027-12-26'), name: 'Proclamation Day and Boxing Day', states: ['SA'] },
  {
    date: d('2027-12-27'),
    name: 'Christmas Day holiday',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
  },
  {
    date: d('2027-12-28'),
    name: 'Boxing Day holiday',
    states: ['ACT', 'NSW', 'NT', 'QLD', 'TAS', 'VIC', 'WA'],
  },
  { date: d('2027-12-28'), name: 'Proclamation Day holiday', states: ['SA'] },
];

/** The last date HOLIDAYS is complete to; past it, nothing is flagged. */
export const HOLIDAYS_UNTIL = '2027-12-31' as LocalDate;

/**
 * The public holiday that may move a bin day on `date` in `state`: one on that day, or earlier in
 * the same Monday-to-Sunday week, since many councils run every later collection that week a day
 * late. The latest such holiday wins.
 */
export function holidayAffecting(
  state: AustralianState | undefined,
  date: LocalDate,
  holidays: readonly PublicHoliday[] = HOLIDAYS,
): PublicHoliday | undefined {
  if (!state) return undefined;
  const monday = addDays(date, -((weekdayIndex(date) + 6) % 7));
  return holidays
    .filter((h) => h.states.includes(state) && h.date >= monday && h.date <= date)
    .at(-1);
}

/** What a council has said about collections on public holidays, from its own website. */
export interface CouncilHolidays {
  /** The council page that says so. */
  source: string;
  /** Collections run as normal on public holidays: always, or over the period its notice covers. */
  normal?: 'always' | { from: LocalDate; to: LocalDate };
  /** Holidays, by name, that `normal` doesn't cover. */
  except?: readonly string[];
  /** Collections the council has moved, usual date to new date. */
  moves?: Readonly<Record<string, LocalDate>>;
}

/**
 * A day's public holiday, and what's known about it: `moved` (the council moved this day's
 * collection here), `normal` (the council says it goes ahead) or `check` (it may move).
 */
export interface DayHoliday {
  name: string;
  date: LocalDate;
  status: 'moved' | 'normal' | 'check';
}

/** The date a council has moved a collection to, if it has. */
export const movedTo = (date: LocalDate, council?: CouncilHolidays) => council?.moves?.[date];

/** The holiday that may affect a day with an estimated collection, and what the council says. */
export function dayHoliday(
  state: AustralianState | undefined,
  date: LocalDate,
  council: CouncilHolidays | undefined,
  moved: boolean,
  holidays: readonly PublicHoliday[] = HOLIDAYS,
): DayHoliday | undefined {
  if (moved && council?.moves) {
    const from = Object.keys(council.moves).find((usual) => council.moves?.[usual] === date);
    const holiday =
      from && holidays.find((h) => h.date === from && (!state || h.states.includes(state)));
    if (holiday) return { name: holiday.name, date: holiday.date, status: 'moved' };
  }
  const holiday = holidayAffecting(state, date, holidays);
  if (!holiday) return undefined;
  const { normal, except = [], moves = {} } = council ?? {};
  const covered =
    !except.includes(holiday.name) &&
    (normal === 'always' ||
      (normal !== undefined && holiday.date >= normal.from && holiday.date <= normal.to));
  // A council that says which collections move for a holiday leaves the rest of that week alone.
  const addressed = holiday.date in moves;
  return {
    name: holiday.name,
    date: holiday.date,
    status: covered || addressed ? 'normal' : 'check',
  };
}

/** How a day's holiday reads, short ("After Christmas Day: may move") and as a sentence. */
export function holidayWords(holiday: DayHoliday, date: LocalDate) {
  const when = holiday.date === date ? holiday.name : `After ${holiday.name}`;
  if (holiday.status === 'moved')
    return {
      label: `Moved from ${holiday.name}`,
      sentence: `Your council moved this collection from ${holiday.name}.`,
    };
  if (holiday.status === 'normal')
    return {
      label: `${when}: collected as normal`,
      sentence: `${holiday.name}: your council says collections go ahead as normal.`,
    };
  return {
    label: `${when}: may move`,
    sentence:
      holiday.date === date
        ? `${holiday.name}: your council may move this collection. Check its website.`
        : `${holiday.name} is earlier this week, so your council may collect a day late. Check its website.`,
  };
}
