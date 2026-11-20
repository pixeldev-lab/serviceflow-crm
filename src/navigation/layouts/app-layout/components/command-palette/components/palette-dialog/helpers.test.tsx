import type { SearchResultsInterface } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { createJobListItem } from '@/testing';

import { buildCommandGroups, buildRecordGroups, filterCommandGroups } from './helpers';

describe('palette dialog helpers', () => {
  it('finds commands by title and keywords and drops empty groups', () => {
    const groups = filterCommandGroups(buildCommandGroups(false), ' DARK ');

    expect(groups.map((group) => group.id)).toEqual(['actions']);
    expect(groups[0]?.options.map((option) => option.title)).toEqual(['Switch to dark theme']);
  });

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
      action: { type: 'navigate', path: '/invoices?search=%2310', hasOrigin: false },
    });
  });
});
