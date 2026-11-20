import dayjs from 'dayjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  getDueDate,
  getPaymentTermsDays,
  getPaymentTermsOptions,
  isIssueDateDisabled,
} from './helpers';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-18T15:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('edit invoice helpers', () => {
  it('counts the terms in days, across months', () => {
    expect(getPaymentTermsDays('2026-11-04', '2026-11-04')).toBe(0);
    expect(getPaymentTermsDays('2026-11-20', '2026-12-20')).toBe(30);
  });

  it('adds non-standard terms to the options in order', () => {
    expect(getPaymentTermsOptions(14).map((option) => option.value)).toEqual([
      0, 7, 14, 15, 30, 45, 60, 90,
    ]);
    expect(getPaymentTermsOptions(21).map((option) => option.label)).toContain('Net 21 days');
    expect(getPaymentTermsOptions(21)[4]).toEqual({ value: 21, label: 'Net 21 days' });
  });

  it('allows issue dates from the job date to today (UTC)', () => {
    const isDisabled = isIssueDateDisabled('2026-11-03');

    expect(isDisabled(dayjs('2026-11-02'))).toBe(true);
    expect(isDisabled(dayjs('2026-11-03'))).toBe(false);
    expect(isDisabled(dayjs('2026-11-18'))).toBe(false);
    expect(isDisabled(dayjs('2026-11-19'))).toBe(true);
  });

  it('derives the due date from the issue date and terms', () => {
    expect(getDueDate(dayjs('2026-11-20'), 14)).toBe('2026-12-04');
    expect(getDueDate(null, 14)).toBeNull();
  });
});
