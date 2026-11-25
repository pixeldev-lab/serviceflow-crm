import { invoicesListQuerySchema } from '@shared/schemas';
import { describe, expect, it } from 'vitest';

import { getSortKey } from './helpers';

const getKey = (query: Record<string, string>) => getSortKey(invoicesListQuerySchema.parse(query));

describe('getSortKey', () => {
  it('starts with unpaid invoices, whatever the direction', () => {
    expect(getKey({})).toBe('unpaid-first');
    expect(getKey({ sortOrder: 'asc' })).toBe('unpaid-first');
  });

  it('finds the chip of a sort in the URL', () => {
    expect(getKey({ sortBy: 'issueDate' })).toBe('issueDate-desc');
    expect(getKey({ sortBy: 'dueDate', sortOrder: 'asc' })).toBe('dueDate-asc');
  });

  it('chooses no chip for a sort of the table only', () => {
    expect(getKey({ sortBy: 'number' })).toBeNull();
    expect(getKey({ sortBy: 'dueDate' })).toBeNull();
  });
});
