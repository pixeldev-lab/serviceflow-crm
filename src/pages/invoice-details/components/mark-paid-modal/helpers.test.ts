import dayjs from 'dayjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isPaymentDateDisabled } from './helpers';

describe('isPaymentDateDisabled', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    // Evening in Texas is already the next day in UTC; the demo works in UTC.
    vi.setSystemTime(new Date('2026-11-18T20:00:00-06:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('allows dates from the issue date to today (UTC)', () => {
    const isDisabled = isPaymentDateDisabled('2026-11-04');

    expect(isDisabled(dayjs('2026-11-03'))).toBe(true);
    expect(isDisabled(dayjs('2026-11-04'))).toBe(false);
    expect(isDisabled(dayjs('2026-11-19'))).toBe(false);
    expect(isDisabled(dayjs('2026-11-20'))).toBe(true);
  });
});
