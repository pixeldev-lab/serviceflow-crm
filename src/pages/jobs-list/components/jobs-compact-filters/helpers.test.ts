import { jobsListQuerySchema } from '@shared/schemas';
import { describe, expect, it, vi } from 'vitest';

import type { JobsFilterKeyType } from '../../types';
import { getActiveChips, getSortKey } from './helpers';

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

describe('getActiveChips: invoice', () => {
  const params = jobsListQuerySchema.parse({ invoice: 'none' });

  it('shows the invoice filter only where it applies and clears it', () => {
    const setParams = vi.fn();
    const chips = getActiveChips(params, setParams, undefined, ['crew', 'invoice']);

    expect(chips.map((chip) => chip.label)).toEqual(['Not invoiced']);
    expect(getActiveChips(params, setParams, undefined, ['crew'])).toEqual([]);

    chips[0]?.onRemove();
    expect(setParams).toHaveBeenCalledWith({ invoice: undefined }, { replace: true });
  });
});

describe('getActiveChips', () => {
  const params = jobsListQuerySchema.parse({ status: 'new,scheduled', priority: 'high' });

  it('has the statuses only where they are behind the button', () => {
    const getLabels = (filters: JobsFilterKeyType[]) =>
      getActiveChips(params, vi.fn(), undefined, filters).map((chip) => chip.label);

    expect(getLabels(['status', 'priority'])).toEqual(['New', 'Scheduled', 'High priority']);
    expect(getLabels(['priority'])).toEqual(['High priority']);
  });

  it('removes one status and keeps the others', () => {
    const setParams = vi.fn();

    getActiveChips(params, setParams, undefined, ['status'])[0]?.onRemove();

    expect(setParams).toHaveBeenCalledWith({ status: ['scheduled'] }, { replace: true });
  });
});
