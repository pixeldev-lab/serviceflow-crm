import { jobsListQuerySchema } from '@shared/schemas';
import { describe, expect, it } from 'vitest';

import { countActiveFilters } from './helpers';

const PARAMS = jobsListQuerySchema.parse({
  status: 'new',
  crewId: 'crew_oak,unassigned',
  priority: 'high',
  dateFrom: '2026-11-01',
  dateTo: '2026-11-30',
});

describe('countActiveFilters', () => {
  it('counts only the given filters and a date range once', () => {
    expect(countActiveFilters(PARAMS, ['crew', 'priority', 'dates'])).toBe(4);
    expect(countActiveFilters(PARAMS, ['dates'])).toBe(1);
    expect(countActiveFilters(PARAMS, [])).toBe(0);
  });

  it('counts an open-ended date range', () => {
    expect(
      countActiveFilters(jobsListQuerySchema.parse({ dateFrom: '2026-11-01' }), ['dates']),
    ).toBe(1);
  });

  it('counts the invoice filter as one', () => {
    const params = jobsListQuerySchema.parse({ invoice: 'none' });

    expect(countActiveFilters(params, ['dates', 'invoice'])).toBe(1);
    expect(countActiveFilters(PARAMS, ['invoice'])).toBe(0);
  });
});
