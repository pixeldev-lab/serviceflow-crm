import { describe, expect, it } from 'vitest';

import { formatDate, formatDateTime, formatMonthYear, formatShortDay } from './format-date';

describe('date formatting', () => {
  it('formats dates and datetimes in UTC', () => {
    expect(formatDate('2026-11-01')).toBe('Nov 1, 2026');
    expect(formatDate('2026-11-30T23:59:00Z')).toBe('Nov 30, 2026');
    expect(formatMonthYear('2026-11-18')).toBe('Nov 2026');
    expect(formatDateTime('2026-11-24T09:30:00Z')).toBe('Nov 24, 2026, 9:30 AM');
    expect(formatShortDay('2026-11-20')).toBe('Fri, Nov 20');
  });
});
