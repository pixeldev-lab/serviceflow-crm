import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  addDays,
  addMonths,
  getMonthStart,
  getTodayUtc,
  getWeekDates,
  getWeekStart,
  isValidDate,
} from './dates.ts';

describe('getTodayUtc', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('uses the UTC date, not the local one', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-18T23:30:00-08:00'));

    expect(getTodayUtc()).toBe('2026-11-19');
  });
});

describe('isValidDate', () => {
  it.each(['2026-11-18', '2028-02-29', '2026-12-31'])('accepts %s', (date) => {
    expect(isValidDate(date)).toBe(true);
  });

  it.each(['2026-02-30', '2027-02-29', '2026-13-01', '2026-1-05', '18.11.2026', '', 'today'])(
    'rejects %s',
    (date) => {
      expect(isValidDate(date)).toBe(false);
    },
  );
});

describe('addDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('is not shifted by daylight saving changes', () => {
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09');
    expect(addDays('2026-10-31', 2)).toBe('2026-11-02');
  });
});

describe('getWeekStart', () => {
  it('returns the Monday of the week', () => {
    expect(getWeekStart('2026-11-18')).toBe('2026-11-16');
    expect(getWeekStart('2026-11-16')).toBe('2026-11-16');
  });

  it('treats Sunday as the last day of the week', () => {
    expect(getWeekStart('2026-11-22')).toBe('2026-11-16');
  });

  it('can start in the previous year', () => {
    expect(getWeekStart('2027-01-01')).toBe('2026-12-28');
  });
});

describe('getWeekDates', () => {
  it('returns seven consecutive dates', () => {
    expect(getWeekDates('2026-12-28')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
  });
});

describe('getMonthStart and addMonths', () => {
  it('returns the first day of the month', () => {
    expect(getMonthStart('2026-11-18')).toBe('2026-11-01');
  });

  it('moves by whole months from the first day, so long months do not overflow', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-01');
    expect(addMonths('2026-11-18', -5)).toBe('2026-06-01');
    expect(addMonths('2026-11-18', 2)).toBe('2027-01-01');
  });
});
