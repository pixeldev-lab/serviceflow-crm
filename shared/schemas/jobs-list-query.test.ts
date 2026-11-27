import { describe, expect, it } from 'vitest';

import { jobsListQuerySchema } from './jobs-list-query.ts';
import { scheduleQuerySchema } from './schedule-query.ts';

describe('jobsListQuerySchema', () => {
  it('opens with defaults when the query is empty', () => {
    expect(jobsListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: 20,
      search: '',
      status: [],
      priority: [],
      crewId: [],
      dateFrom: undefined,
      dateTo: undefined,
      invoice: undefined,
      sortBy: 'openFirst',
      sortOrder: 'desc',
    });
  });

  it('keeps a known invoice filter and drops anything else', () => {
    expect(jobsListQuerySchema.parse({ invoice: 'none' }).invoice).toBe('none');
    expect(jobsListQuerySchema.parse({ invoice: 'invoiced' }).invoice).toBe('invoiced');
    expect(jobsListQuerySchema.parse({ invoice: 'paid' }).invoice).toBeUndefined();
  });

  it('parses comma-separated filters and numbers from the URL', () => {
    const params = jobsListQuerySchema.parse({
      page: '3',
      pageSize: '50',
      search: '  patio ',
      status: 'new,in_progress',
      crewId: 'crew_oak,unassigned',
      dateFrom: '2026-11-01',
      sortBy: 'totalCents',
      sortOrder: 'asc',
    });

    expect(params).toMatchObject({
      page: 3,
      pageSize: 50,
      search: 'patio',
      status: ['new', 'in_progress'],
      crewId: ['crew_oak', 'unassigned'],
      dateFrom: '2026-11-01',
      sortBy: 'totalCents',
      sortOrder: 'asc',
    });
  });

  it('falls back to defaults for broken values instead of failing', () => {
    const params = jobsListQuerySchema.parse({
      page: '-2',
      pageSize: '13',
      status: 'new,done,,scheduled',
      dateTo: 'yesterday',
      sortBy: 'password',
      sortOrder: 'sideways',
    });

    expect(params).toMatchObject({
      page: 1,
      pageSize: 20,
      status: ['new', 'scheduled'],
      dateTo: undefined,
      sortBy: 'openFirst',
      sortOrder: 'desc',
    });
  });

  it('cuts a search text that is too long instead of ignoring it', () => {
    const longest = 'x'.repeat(100);

    expect(jobsListQuerySchema.parse({ search: longest }).search).toBe(longest);
    expect(jobsListQuerySchema.parse({ search: `${longest}y` }).search).toBe(longest);
    // No space at the end of the cut text: the search field never reports one.
    expect(jobsListQuerySchema.parse({ search: `${'x'.repeat(99)} y` }).search).toBe(
      'x'.repeat(99),
    );
  });

  it('drops a date that is not in the calendar', () => {
    expect(
      jobsListQuerySchema.parse({ dateFrom: '2026-13-45', dateTo: '2026-02-30' }),
    ).toMatchObject({ dateFrom: undefined, dateTo: undefined });
  });

  it('drops malformed ids and keeps at most 20', () => {
    const ids = Array.from({ length: 25 }, (_, index) => `crew_${index}`);

    expect(jobsListQuerySchema.parse({ crewId: 'crew_oak,bad id,<x>' }).crewId).toEqual([
      'crew_oak',
    ]);
    expect(jobsListQuerySchema.parse({ crewId: ids.join(',') }).crewId).toHaveLength(20);
  });
});

describe('scheduleQuerySchema', () => {
  it('keeps a real date and drops an impossible one', () => {
    expect(scheduleQuerySchema.parse({ date: '2026-11-18' }).date).toBe('2026-11-18');
    expect(scheduleQuerySchema.parse({ date: '2026-02-30' }).date).toBeUndefined();
  });
});
