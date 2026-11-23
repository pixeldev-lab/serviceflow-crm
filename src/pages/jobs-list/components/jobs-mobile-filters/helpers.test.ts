import { jobsListQuerySchema } from '@shared/schemas';
import { describe, expect, it } from 'vitest';

import { getSortKey } from './helpers';

const getKey = (query: Record<string, string>) => getSortKey(jobsListQuerySchema.parse(query));

describe('getSortKey', () => {
  it('starts with open jobs, whatever the direction', () => {
    expect(getKey({})).toBe('open-first');
    expect(getKey({ sortOrder: 'asc' })).toBe('open-first');
  });

  it('finds the chip of a sort in the URL', () => {
    expect(getKey({ sortBy: 'scheduledDate', sortOrder: 'asc' })).toBe('date-asc');
    expect(getKey({ sortBy: 'scheduledDate' })).toBe('date-desc');
    expect(getKey({ sortBy: 'totalCents' })).toBe('total-desc');
  });

  it('chooses no chip for a sort of the table only', () => {
    expect(getKey({ sortBy: 'status' })).toBeNull();
    expect(getKey({ sortBy: 'totalCents', sortOrder: 'asc' })).toBeNull();
  });
});
