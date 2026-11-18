import { describe, expect, it } from 'vitest';

import { getTimeRange } from './get-time-range';

describe('getTimeRange', () => {
  it('adds the duration to the start time', () => {
    expect(getTimeRange('09:00', 150)).toBe('09:00–11:30');
    expect(getTimeRange('07:45', 15)).toBe('07:45–08:00');
  });

  it('wraps past midnight', () => {
    expect(getTimeRange('23:00', 120)).toBe('23:00–01:00');
  });
});
