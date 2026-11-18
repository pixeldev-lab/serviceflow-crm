import { describe, expect, it } from 'vitest';

import { formatMoney } from './format-money';

describe('formatMoney', () => {
  it('formats cents as US dollars', () => {
    expect(formatMoney(12_345)).toBe('$123.45');
    expect(formatMoney(125_000_00)).toBe('$125,000.00');
    expect(formatMoney(0)).toBe('$0.00');
  });
});
