import { describe, expect, it } from 'vitest';

import { toSearchParams } from './to-search-params.ts';

describe('toSearchParams', () => {
  it('joins arrays with commas and stringifies scalars', () => {
    const params = toSearchParams({ status: ['new', 'scheduled'], page: 2, isArchived: false });

    expect(params.toString()).toBe('status=new%2Cscheduled&page=2&isArchived=false');
  });

  it('skips empty values and empty arrays', () => {
    const params = toSearchParams({ search: '', crewId: null, tag: undefined, status: [] });

    expect(params.toString()).toBe('');
  });

  it('keeps zero', () => {
    expect(toSearchParams({ offset: 0 }).get('offset')).toBe('0');
  });
});
