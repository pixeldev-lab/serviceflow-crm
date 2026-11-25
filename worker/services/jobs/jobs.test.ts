import { jobsListQuerySchema, type JobInputType } from '@shared/schemas';
import type { JobStatusType } from '@shared/types';
import { describe, expect, it, vi } from 'vitest';

import { bulkUpdateJobs, createJob, exportJobsCsv, moveJob, updateJob } from './jobs';
import type {
  CatalogServiceRowInterface,
  CrewDayJobRowInterface,
  JobListRowInterface,
  JobRowInterface,
} from './types';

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

describe('bulkUpdateJobs: many jobs', () => {
  it('reads the most jobs that may be selected within the parameters D1 takes', async () => {
    const { db } = createFakeDb([]);
    const prepare = vi.spyOn(db, 'prepare');
    const jobIds = Array.from({ length: 100 }, (_, index) => `job_${index}`);

    await bulkUpdateJobs(db, 'ws_1', { action: 'change_status', jobIds, status: 'cancelled' });

    // D1 refuses a statement with more than 100 parameters.
    expect(prepare.mock.calls[0]?.[0].match(/\?\d+/g)?.length).toBeLessThanOrEqual(100);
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
const createFormFakeDb = (row: JobRowInterface, crewDayRows: CrewDayJobRowInterface[] = []) => {
  const writes: RecordedStatementInterface[] = [];
  const reads: RecordedStatementInterface[] = [];
  const prepare = (sql: string) => {
    const statement = {
      sql,
      params: [] as unknown[],
      bind: (...params: unknown[]) => {
        statement.params = params;
        return statement;
      },
      first: async () => row,
      all: async () => {
        reads.push({ sql, params: statement.params });
        return { results: crewDayRows };
      },
      run: async () => {
        writes.push({ sql, params: statement.params });
        throw WRITE_DONE;
      },
    };

    return statement;
  };
  const batch = async (statements: RecordedStatementInterface[]) => {
    const [first] = statements;

    if (first && !first.sql.includes('FROM properties')) {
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
  return { db: { prepare, batch } as unknown as D1Database, writes, reads };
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

const createCrewDayRow = (patch: Partial<CrewDayJobRowInterface>): CrewDayJobRowInterface => ({
  id: 'job_other',
  number: 1050,
  crew_id: 'crew_oak',
  scheduled_date: '2026-11-20',
  start_time: '08:30',
  duration_minutes: 60,
  status: 'scheduled',
  title: 'Hedge trimming',
  client_name: 'Hailey Duarte',
  ...patch,
});

const activeJobInput: JobInputType = {
  ...jobInput,
  lineItems: [{ serviceId: 'svc_mowing', quantity: 1 }],
};

const OVERLAP_CONFLICT = {
  id: 'job_other',
  number: 1050,
  clientName: 'Hailey Duarte',
  title: 'Hedge trimming',
  startTime: '08:30',
  durationMinutes: 60,
};

describe('crew overlap check', () => {
  it('refuses a new job that overlaps another job of the crew, with the conflicts', async () => {
    const touching = createCrewDayRow({ id: 'job_touching', start_time: '09:00' });
    const { db, writes, reads } = createFormFakeDb(createJobRow('job_1', 1001, 'new', null), [
      createCrewDayRow({}),
      touching,
    ]);

    await expect(createJob(db, 'ws_1', activeJobInput)).rejects.toMatchObject({
      code: 'SCHEDULE_OVERLAP',
      status: 409,
      message: 'The crew already has a job at this time: #1050.',
      conflicts: [OVERLAP_CONFLICT],
    });
    expect(reads[0]?.params).toEqual(['ws_1', 'crew_oak', '2026-11-20', '']);
    expect(writes).toHaveLength(0);
  });

  it('saves without checking when the user allowed the overlap', async () => {
    const { db, writes, reads } = createFormFakeDb(createJobRow('job_1', 1001, 'new', null), [
      createCrewDayRow({}),
    ]);

    await expect(createJob(db, 'ws_1', { ...activeJobInput, allowOverlap: true })).rejects.toBe(
      WRITE_DONE,
    );
    expect(reads).toHaveLength(0);
    expect(writes[0]?.sql).toContain('INSERT INTO jobs');
  });

  it('does not check an edit that keeps the crew, day and time', async () => {
    const row = createJobRow('job_1', 1001, 'scheduled', 'crew_oak');
    const { db, reads } = createFormFakeDb(row, [createCrewDayRow({})]);
    const input = { ...activeJobInput, lineItems: [{ serviceId: 'svc_mowing', quantity: 2 }] };

    await expect(updateJob(db, 'ws_1', 'job_1', input)).rejects.toBe(WRITE_DONE);
    expect(reads).toHaveLength(0);
  });

  it('checks an edit that changes the time, leaving the job itself out', async () => {
    const row = createJobRow('job_1', 1001, 'scheduled', 'crew_oak');
    const { db, writes, reads } = createFormFakeDb(row, [createCrewDayRow({})]);
    const input = { ...activeJobInput, startTime: '09:00' };

    await expect(updateJob(db, 'ws_1', 'job_1', input)).rejects.toMatchObject({
      code: 'SCHEDULE_OVERLAP',
    });
    expect(reads[0]?.params).toEqual(['ws_1', 'crew_oak', '2026-11-20', 'job_1']);
    expect(writes).toHaveLength(0);
  });

  it('refuses a move into an overlapping slot, keeping the start time', async () => {
    const row = { ...createJobRow('job_1', 1001, 'scheduled', 'crew_cedar'), start_time: '09:00' };
    const { db, writes, reads } = createFormFakeDb(row, [
      createCrewDayRow({ start_time: '09:30', number: 1051 }),
      createCrewDayRow({
        id: 'job_early',
        start_time: '08:00',
        duration_minutes: 90,
        number: 1052,
      }),
    ]);
    const input = { scheduledDate: '2026-11-20', crewId: 'crew_oak' };

    await expect(moveJob(db, 'ws_1', 'job_1', input)).rejects.toMatchObject({
      code: 'SCHEDULE_OVERLAP',
      message: 'The crew already has jobs at this time: #1052, #1051.',
    });
    expect(reads[0]?.params).toEqual(['ws_1', 'crew_oak', '2026-11-20', 'job_1']);
    expect(writes).toHaveLength(0);

    await expect(moveJob(db, 'ws_1', 'job_1', { ...input, allowOverlap: true })).rejects.toBe(
      WRITE_DONE,
    );
    expect(writes[0]?.sql).toContain('UPDATE jobs SET scheduled_date');
  });

  it('never checks a move to Unassigned', async () => {
    const { db, reads } = createFormFakeDb(createJobRow('job_1', 1001, 'new', 'crew_cedar'), [
      createCrewDayRow({}),
    ]);

    await expect(
      moveJob(db, 'ws_1', 'job_1', { scheduledDate: '2026-11-21', crewId: null }),
    ).rejects.toBe(WRITE_DONE);
    expect(reads).toHaveLength(0);
  });
});

describe('exportJobsCsv', () => {
  it('exports every filtered row of the workspace without paging, in list order', async () => {
    const row: JobListRowInterface = {
      ...createJobRow('job_1', 1001, 'in_progress', 'crew_oak'),
      title: 'Spring clean-up, front beds',
      client_name: 'Aaron Brennan',
      client_type: 'residential',
      property_label: 'Home',
      property_city: 'Austin',
      crew_name: 'Oak crew',
      crew_color: '#2f6b3a',
      invoice_id: null,
    };
    const { db } = createFakeDb([row]);
    const prepared: RecordedStatementInterface[] = [];
    const prepare = db.prepare.bind(db);
    const recordingDb = {
      prepare: (sql: string) => {
        const statement = prepare(sql);
        const bind = statement.bind.bind(statement);
        statement.bind = (...params: unknown[]) => {
          prepared.push({ sql, params });
          return bind(...params);
        };
        return statement;
      },
    } as unknown as D1Database;
    const query = jobsListQuerySchema.parse({ status: 'in_progress', page: '3', pageSize: '10' });

    const csv = await exportJobsCsv(recordingDb, 'ws_1', query);

    expect(prepared).toHaveLength(1);
    expect(prepared[0].sql).toContain('ORDER BY');
    expect(prepared[0].sql).not.toContain('OFFSET');
    expect(prepared[0].params[0]).toBe('ws_1');
    expect(prepared[0].params).toContain('in_progress');
    expect(prepared[0].params.at(-1)).toBe(1000);
    expect(csv.split('\r\n')).toEqual([
      'Job #,Title,Client,Client type,Property,City,Date,Start,Duration (min),Crew,Status,Priority,Total before tax (USD)',
      '1001,"Spring clean-up, front beds",Aaron Brennan,Residential,Home,Austin,2026-11-20,08:00,60,Oak crew,In progress,Medium,65.00',
      '',
    ]);
  });
});
