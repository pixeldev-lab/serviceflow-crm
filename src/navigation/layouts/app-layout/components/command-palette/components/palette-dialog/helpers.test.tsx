import type { SearchResultsInterface } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { createJobListItem } from '@/testing';

import { buildRecordGroups } from './helpers';

describe('palette dialog helpers', () => {
  it('adds "See all" only when a group has more records than it shows', () => {
    const results: SearchResultsInterface = {
      clients: { items: [], total: 0 },
      jobs: { items: [createJobListItem()], total: 1 },
      invoices: { items: [], total: 3 },
    };

    const groups = buildRecordGroups(results, '#10');

    expect(groups.map((group) => group.id)).toEqual(['jobs', 'invoices']);
    expect(groups[0]?.options.map((option) => option.title)).toEqual(['#1001 · Lawn mowing']);
    expect(groups[1]?.options[0]).toMatchObject({
      title: 'See all 3 invoices',
      path: '/invoices?search=%2310',
      hasOrigin: false,
    });
  });
});
