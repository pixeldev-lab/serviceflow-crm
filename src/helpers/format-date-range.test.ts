import { describe, expect, it } from 'vitest';

import { formatDateRange } from './format-date-range';

describe('formatDateRange', () => {
  it('shows both ends, one end or one day', () => {
    expect(formatDateRange('2026-11-17', '2026-11-24')).toBe('Nov 17 – Nov 24');
    expect(formatDateRange('2026-11-17')).toBe('From Nov 17');
    expect(formatDateRange(undefined, '2026-11-24')).toBe('Until Nov 24');
    expect(formatDateRange('2026-11-17', '2026-11-17')).toBe('Nov 17');
  });

  it('is null without dates', () => {
    expect(formatDateRange()).toBeNull();
  });
});
