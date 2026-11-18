import { describe, expect, it } from 'vitest';

import {
  getDashboardDates,
  toJobsByStatus,
  toRevenueByCategory,
  toRevenueByMonth,
} from './helpers';

describe('getDashboardDates', () => {
  it('derives every window from today', () => {
    expect(getDashboardDates('2026-11-18')).toEqual({
      today: '2026-11-18',
      monthStart: '2026-11-01',
      monthEnd: '2026-11-30',
      previousMonthStart: '2026-10-01',
      previousMonthSameDay: '2026-10-18',
      averageStart: '2026-10-20',
      previousAverageStart: '2026-09-20',
      previousAverageEnd: '2026-10-19',
      revenuePeriodStart: '2026-06-01',
    });
  });

  it('caps the same day of last month at its last day', () => {
    expect(getDashboardDates('2026-03-31').previousMonthSameDay).toBe('2026-02-28');
    expect(getDashboardDates('2028-03-30').previousMonthSameDay).toBe('2028-02-29');
  });

  it('crosses the year boundary', () => {
    const dates = getDashboardDates('2027-01-05');

    expect(dates.previousMonthStart).toBe('2026-12-01');
    expect(dates.previousMonthSameDay).toBe('2026-12-05');
    expect(dates.revenuePeriodStart).toBe('2026-08-01');
  });
});

describe('toRevenueByMonth', () => {
  it('returns six months oldest first and fills gaps with zeros', () => {
    const months = toRevenueByMonth('2026-06-01', [
      { month: '2026-11', amount_cents: 500_00, count: 2 },
      { month: '2026-07', amount_cents: 120_00, count: 1 },
    ]);

    expect(months.map((item) => item.month)).toEqual([
      '2026-06',
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
    ]);
    expect(months.map((item) => item.amountCents)).toEqual([0, 120_00, 0, 0, 0, 500_00]);
  });
});

describe('toRevenueByCategory', () => {
  it('lists every category, largest first', () => {
    const categories = toRevenueByCategory([
      { category: 'irrigation', amount_cents: 300 },
      { category: 'hardscape', amount_cents: 900 },
    ]);

    expect(categories[0]).toEqual({ category: 'hardscape', amountCents: 900 });
    expect(categories[1]).toEqual({ category: 'irrigation', amountCents: 300 });
    expect(categories.slice(2).every((item) => item.amountCents === 0)).toBe(true);
  });
});

describe('toJobsByStatus', () => {
  it('returns every status, zeros without a row', () => {
    expect(toJobsByStatus(null)).toEqual([
      { status: 'new', count: 0 },
      { status: 'scheduled', count: 0 },
      { status: 'in_progress', count: 0 },
      { status: 'completed', count: 0 },
      { status: 'cancelled', count: 0 },
    ]);
  });
});
