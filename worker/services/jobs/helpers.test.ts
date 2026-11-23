import { DatabaseSync } from 'node:sqlite';

import { jobsListQuerySchema } from '@shared/schemas';
import type { JobStatusType } from '@shared/types';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildJobsOrderBy } from './helpers';

interface JobIdInterface {
  id: string;
}

type JobRowType = [id: string, status: JobStatusType, date: string, time: string];

let sqlite = new DatabaseSync(':memory:');

const listIds = (query: Record<string, string> = {}) => {
  const orderBy = buildJobsOrderBy(jobsListQuerySchema.parse(query));
  const rows = sqlite.prepare(`SELECT j.id FROM jobs AS j ${orderBy}`).all() as JobIdInterface[];

  return rows.map((row) => row.id);
};

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:');
  sqlite.exec('CREATE TABLE jobs (id TEXT, status TEXT, scheduled_date TEXT, start_time TEXT)');
  const insert = sqlite.prepare('INSERT INTO jobs VALUES (?, ?, ?, ?)');
  const rows: JobRowType[] = [
    ['done_old', 'completed', '2026-10-01', '08:00'],
    ['far', 'scheduled', '2026-12-05', '08:00'],
    ['cancelled_ahead', 'cancelled', '2026-12-01', '08:00'],
    ['today_late', 'new', '2026-11-23', '14:00'],
    ['done_late', 'completed', '2026-11-20', '13:00'],
    ['twin_b', 'scheduled', '2026-11-24', '08:00'],
    ['twin_a', 'new', '2026-11-24', '08:00'],
    ['overdue', 'in_progress', '2026-11-21', '10:00'],
    ['today_early', 'scheduled', '2026-11-23', '07:30'],
    ['done_early', 'completed', '2026-11-20', '08:00'],
  ];
  rows.forEach((row) => insert.run(...row));
});

describe('buildJobsOrderBy', () => {
  const openFirst = [
    'overdue',
    'today_early',
    'today_late',
    'twin_a',
    'twin_b',
    'far',
    'cancelled_ahead',
    'done_late',
    'done_early',
    'done_old',
  ];

  it('starts with open jobs from the earliest date, then finished ones from the latest', () => {
    expect(listIds()).toEqual(openFirst);
  });

  it('has no direction for the default order', () => {
    expect(listIds({ sortOrder: 'asc' })).toEqual(openFirst);
  });

  it('sorts by date alone when asked', () => {
    expect(listIds({ sortBy: 'scheduledDate', sortOrder: 'asc' }).slice(0, 3)).toEqual([
      'done_old',
      'done_early',
      'done_late',
    ]);
    expect(listIds({ sortBy: 'scheduledDate' }).slice(0, 2)).toEqual(['far', 'cancelled_ahead']);
  });
});
