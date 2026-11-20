import type { JobInputType } from '@shared/schemas';
import type { JobStatusType } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { bulkUpdateJobs, createJob, updateJob } from './jobs';
import type { CatalogServiceRowInterface, JobRowInterface } from './types';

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

const jobInput: JobInputType = {
  clientId: 'cli_001',
  propertyId: 'prp_001',
  crewId: 'crew_oak',
  title: 'Lawn mowing',
  scheduledDate: '2026-11-20',
  startTime: '08:00',
  durationMinutes: 60,
  priority: 'medium',
  lineItems: [
    { serviceId: 'svc_mowing', quantity: 1 },
    { serviceId: 'svc_aeration', quantity: 1 },
  ],
  notes: '',
};

const catalog: CatalogServiceRowInterface[] = [
  { id: 'svc_mowing', name: 'Lawn mowing', unit: 'visit', unit_price_cents: 6500, is_active: 1 },
  { id: 'svc_aeration', name: 'Aeration', unit: 'visit', unit_price_cents: 9000, is_active: 0 },
];

/** Stops the service right after the job write, so the test can read what was written. */
const WRITE_DONE = new Error('write done');

/** D1 stand-in for create / update: answers the reference checks, records the job write. */
const createFormFakeDb = (row: JobRowInterface) => {
  const writes: RecordedStatementInterface[] = [];
  const prepare = (sql: string) => {
    const statement = {
      sql,
      params: [] as unknown[],
      bind: (...params: unknown[]) => {
        statement.params = params;
        return statement;
      },
      first: async () => row,
      run: async () => {
        writes.push({ sql, params: statement.params });
        throw WRITE_DONE;
      },
    };

    return statement;
  };
  const batch = async (statements: RecordedStatementInterface[]) => {
    const [first] = statements;

    if (!first?.sql.includes('FROM properties')) {
      writes.push(...statements.map(({ sql, params }) => ({ sql, params })));
      throw WRITE_DONE;
    }

    return [
      { results: [{ client_id: 'cli_001', client_name: 'Aaron Brennan' }] },
      { results: [{ id: 'crew_oak' }] },
      { results: catalog },
    ];
  };

  // Only the methods the service calls are implemented.
  return { db: { prepare, batch } as unknown as D1Database, writes };
};

describe('job line items: inactive services', () => {
  it('rejects an inactive service on a new job with a field error', async () => {
    const { db, writes } = createFormFakeDb(createJobRow('job_1', 1001, 'new', null));

    await expect(createJob(db, 'ws_1', jobInput)).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      fields: [
        { path: 'lineItems.1.serviceId', message: 'This service is inactive. Choose another one' },
      ],
    });
    expect(writes).toHaveLength(0);
  });

  it('rejects an inactive service added to an existing job', async () => {
    const { db, writes } = createFormFakeDb(createJobRow('job_1', 1001, 'scheduled', 'crew_oak'));

    await expect(updateJob(db, 'ws_1', 'job_1', jobInput)).rejects.toMatchObject({
      fields: [{ path: 'lineItems.1.serviceId' }],
    });
    expect(writes).toHaveLength(0);
  });

  it('keeps an inactive service that is already on the job, with its price', async () => {
    const row = {
      ...createJobRow('job_1', 1001, 'scheduled', 'crew_oak'),
      line_items: JSON.stringify([
        {
          serviceId: 'svc_aeration',
          name: 'Aeration',
          unit: 'visit',
          quantity: 1,
          unitPriceCents: 8000,
        },
      ]),
    };
    const { db, writes } = createFormFakeDb(row);

    await expect(updateJob(db, 'ws_1', 'job_1', jobInput)).rejects.toBe(WRITE_DONE);

    const lineItems = JSON.parse(String(writes[0]?.params[10]));

    expect(lineItems).toEqual([
      {
        serviceId: 'svc_mowing',
        name: 'Lawn mowing',
        unit: 'visit',
        quantity: 1,
        unitPriceCents: 6500,
      },
      {
        serviceId: 'svc_aeration',
        name: 'Aeration',
        unit: 'visit',
        quantity: 1,
        unitPriceCents: 8000,
      },
    ]);
  });
});
