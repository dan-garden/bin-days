import { describe, expect, it } from 'vitest';
import {
  dayHoliday,
  holidayAffecting,
  holidayWords,
  type PublicHoliday,
} from '../src/core/holidays.js';
import type { LocalDate } from '../src/core/types.js';

const d = (s: string) => s as LocalDate;
const list: PublicHoliday[] = [
  { date: d('2026-12-25'), name: 'Christmas Day', states: ['NSW', 'QLD'] },
  { date: d('2026-12-28'), name: 'Boxing Day (additional day)', states: ['NSW'] },
  { date: d('2027-01-01'), name: "New Year's Day", states: ['NSW', 'QLD'] },
];

describe('public holidays', () => {
  it('flags the holiday and the rest of its week, not the days before', () => {
    expect(holidayAffecting('QLD', d('2026-12-24'), list)).toBeUndefined();
    expect(holidayAffecting('QLD', d('2026-12-25'), list)?.name).toBe('Christmas Day');
    expect(holidayAffecting('QLD', d('2026-12-27'), list)?.name).toBe('Christmas Day');
    // A new week starts on Monday.
    expect(holidayAffecting('QLD', d('2026-12-28'), list)).toBeUndefined();
  });

  it("only counts the council's own state, and the latest holiday that week", () => {
    expect(holidayAffecting('VIC', d('2026-12-25'), list)).toBeUndefined();
    expect(holidayAffecting('NSW', d('2026-12-29'), list)?.name).toBe(
      'Boxing Day (additional day)',
    );
    expect(holidayAffecting('NSW', d('2027-01-01'), list)?.name).toBe("New Year's Day");
    expect(holidayAffecting(undefined, d('2026-12-25'), list)).toBeUndefined();
  });

  it('says whether the day is the holiday or after it, and what the council said', () => {
    const xmas = { name: 'Christmas Day', date: d('2026-12-25') };
    expect(holidayWords({ ...xmas, status: 'check' }, d('2026-12-25')).label).toBe(
      'Christmas Day: may move',
    );
    expect(holidayWords({ ...xmas, status: 'check' }, d('2026-12-26')).label).toBe(
      'After Christmas Day: may move',
    );
    expect(holidayWords({ ...xmas, status: 'moved' }, d('2026-12-26')).label).toBe(
      'Moved from Christmas Day',
    );
    expect(holidayWords({ ...xmas, status: 'normal' }, d('2026-12-25')).label).toBe(
      'Christmas Day: collected as normal',
    );
  });

  it("applies a council's own statement, and nothing more", () => {
    const council = {
      source: 'https://example.org',
      normal: 'always' as const,
      except: ['Christmas Day'],
      moves: { '2026-12-25': d('2026-12-26') },
    };
    const qld = (date: string, moved = false) =>
      dayHoliday('QLD', d(date), council, moved, list)?.status;
    expect(qld('2026-12-26', true)).toBe('moved');
    // Christmas is covered by the council's move, so the rest of that week is as normal.
    expect(qld('2026-12-26')).toBe('normal');
    expect(qld('2027-01-01')).toBe('normal');
    // No statement at all: check.
    expect(dayHoliday('QLD', d('2027-01-01'), undefined, false, list)?.status).toBe('check');
    // Excepted and not moved: check.
    const noMoves = { ...council, moves: {} };
    expect(dayHoliday('QLD', d('2026-12-25'), noMoves, false, list)?.status).toBe('check');
  });
});
