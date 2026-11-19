import type { JobStatusType } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { bulkUpdateJobs } from './jobs';
import type { JobRowInterface } from './types';

interface RecordedStatementInterface {
  sql: string;
  params: unknown[];
}

const createJobRow = (
  id: string,
  number: number,
  status: JobStatusType,
  crewId: string | null,
): JobRowInterface => ({
  id,
  number,
  client_id: 'cli_001',
  property_id: 'prp_001',
  crew_id: crewId,
  title: 'Lawn mowing',
  scheduled_date: '2026-11-20',
  start_time: '08:00',
  duration_minutes: 60,
  status,
  priority: 'medium',
  line_items: '[]',
  total_cents: 6500,
  notes: '',
  photos: '[]',
  status_history: JSON.stringify([{ status: 'new', at: '2026-11-01T08:00:00Z' }]),
  created_at: '2026-11-01T08:00:00Z',
  updated_at: '2026-11-01T08:00:00Z',
});

/** D1 stand-in: answers the job and crew reads, records the batched writes. */
const createFakeDb = (rows: JobRowInterface[]) => {
  const batches: RecordedStatementInterface[][] = [];
  const prepare = (sql: string) => {
    const statement = {
      sql,
      params: [] as unknown[],
      bind: (...params: unknown[]) => {
        statement.params = params;
        return statement;
      },
      all: async () => ({ results: rows }),
      first: async () => ({ id: 'crew_oak' }),
    };

    return statement;
  };
  const db = {
    prepare,
    batch: async (statements: RecordedStatementInterface[]) => {
      batches.push(statements.map(({ sql, params }) => ({ sql, params })));
      return [];
    },
  };

  // Only the methods the service calls are implemented.
  return { db: db as unknown as D1Database, batches };
};

describe('bulkUpdateJobs: assign crew', () => {
  it('schedules new jobs that get a crew, with status history and activity', async () => {
    const { db, batches } = createFakeDb([
      createJobRow('job_1', 1001, 'new', null),
      createJobRow('job_2', 1002, 'scheduled', 'crew_cedar'),
    ]);

    const result = await bulkUpdateJobs(db, 'ws_1', {
      action: 'assign_crew',
      jobIds: ['job_1', 'job_2'],
      crewId: 'crew_oak',
    });

    expect(result).toEqual({ updatedCount: 2, scheduledCount: 1, skipped: [] });
    expect(batches).toHaveLength(1);

    const statements = batches[0];
    const statusUpdates = statements.filter((item) => item.sql.includes('SET status ='));
    const activities = statements.filter((item) => item.sql.includes('INSERT INTO activities'));

    expect(statusUpdates).toHaveLength(1);
    expect(statusUpdates[0].params.slice(0, 3)).toEqual(['ws_1', 'job_1', 'scheduled']);
    expect(JSON.parse(statusUpdates[0].params[3] as string)).toEqual([
      { status: 'new', at: '2026-11-01T08:00:00Z' },
      { status: 'scheduled', at: expect.any(String) },
    ]);
    expect(activities).toHaveLength(1);
    expect(activities[0].params).toContain('Job #1001 marked as Scheduled');
    expect(statements.filter((item) => item.sql.includes('SET crew_id ='))).toHaveLength(2);
  });

  it('keeps new jobs new when the crew is removed', async () => {
    const { db, batches } = createFakeDb([createJobRow('job_1', 1001, 'new', 'crew_cedar')]);

    const result = await bulkUpdateJobs(db, 'ws_1', {
      action: 'assign_crew',
      jobIds: ['job_1'],
      crewId: null,
    });

    expect(result).toEqual({ updatedCount: 1, scheduledCount: 0, skipped: [] });
    expect(batches[0].map((item) => item.sql)).toEqual([expect.stringContaining('SET crew_id =')]);
  });
});
