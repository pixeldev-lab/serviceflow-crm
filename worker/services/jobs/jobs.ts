import {
  JOB_LOCKED_STATUSES,
  JOB_MOVE_ERROR_MESSAGES,
  JOB_STATUSES_WITH_CREW,
} from '@shared/constants';
import {
  findScheduleOverlaps,
  getJobMoveError,
  getJobStatusChangeError,
  getMovedJobStatus,
} from '@shared/helpers';
import type {
  JobInputType,
  JobScheduleInputType,
  JobsBulkInputType,
  JobsListQueryType,
} from '@shared/schemas';
import type {
  BulkJobsResultInterface,
  BulkJobsSkippedInterface,
  JobDetailsInterface,
  JobListItemInterface,
  JobStatusHistoryEntryInterface,
  JobStatusType,
  LineItemInterface,
  PaginatedResponseInterface,
  ScheduleSlotInterface,
} from '@shared/types';

import {
  ApiError,
  createId,
  EXPORT_MAX_ROWS,
  invoiceStatusSql,
  toCsv,
  toPlaceholders,
} from '../../helpers';
import { buildActivityStatement } from '../activity';
import {
  BULK_CREW_JOBS_SQL,
  CREW_DAY_JOBS_SQL,
  JOB_CSV_COLUMNS,
  JOB_COLUMNS_SQL,
  JOB_LIST_FROM_SQL,
  JOB_LIST_SELECT_SQL,
  NOW_SQL,
} from './constants';
import {
  buildJobsOrderBy,
  buildJobsWhere,
  findBulkOverlaps,
  getTotalCents,
  toJob,
  toJobListItem,
  toScheduleConflict,
  toScheduledJobSlot,
} from './helpers';
import type {
  CatalogServiceRowInterface,
  CrewDayJobRowInterface,
  JobClientRowInterface,
  JobInvoiceRowInterface,
  JobListRowInterface,
  JobPropertyRowInterface,
  JobRowInterface,
  ResolvedJobInputInterface,
} from './types';

const STATUS_LABELS: Record<JobStatusType, string> = {
  new: 'New',
  scheduled: 'Scheduled',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const MOVE_DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const nowIso = (): string => `${new Date().toISOString().slice(0, 19)}Z`;

const fieldError = (path: string, message: string) =>
  new ApiError('VALIDATION_ERROR', 'Some fields are invalid.', [{ path, message }]);

export const listJobs = async (
  db: D1Database,
  workspaceId: string,
  query: JobsListQueryType,
): Promise<PaginatedResponseInterface<JobListItemInterface>> => {
  const where = buildJobsWhere(query);
  const limitIndex = where.params.length + 2;
  const [countResult, pageResult] = await db.batch<unknown>([
    db
      .prepare(`SELECT COUNT(*) AS total ${JOB_LIST_FROM_SQL} ${where.sql}`)
      .bind(workspaceId, ...where.params),
    db
      .prepare(
        `${JOB_LIST_SELECT_SQL} ${JOB_LIST_FROM_SQL} ${where.sql} ${buildJobsOrderBy(query)}
         LIMIT ?${limitIndex} OFFSET ?${limitIndex + 1}`,
      )
      .bind(workspaceId, ...where.params, query.pageSize, (query.page - 1) * query.pageSize),
  ]);
  const total = (countResult?.results[0] as { total: number } | undefined)?.total ?? 0;
  const rows = (pageResult?.results ?? []) as JobListRowInterface[];

  return { items: rows.map(toJobListItem), total, page: query.page, pageSize: query.pageSize };
};

/** Every row that matches the list filters and sort (no paging), as CSV; capped at EXPORT_MAX_ROWS. */
export const exportJobsCsv = async (
  db: D1Database,
  workspaceId: string,
  query: JobsListQueryType,
): Promise<string> => {
  const where = buildJobsWhere(query);
  const { results } = await db
    .prepare(
      `${JOB_LIST_SELECT_SQL} ${JOB_LIST_FROM_SQL} ${where.sql} ${buildJobsOrderBy(query)}
       LIMIT ?${where.params.length + 2}`,
    )
    .bind(workspaceId, ...where.params, EXPORT_MAX_ROWS)
    .all<JobListRowInterface>();

  return toCsv(JOB_CSV_COLUMNS, results.map(toJobListItem));
};

const getJobRow = async (db: D1Database, workspaceId: string, jobId: string) => {
  const row = await db
    .prepare(`SELECT ${JOB_COLUMNS_SQL} FROM jobs AS j WHERE j.workspace_id = ?1 AND j.id = ?2`)
    .bind(workspaceId, jobId)
    .first<JobRowInterface>();

  if (!row) {
    throw new ApiError('NOT_FOUND', 'Job not found.');
  }

  return row;
};

export const getJobDetails = async (
  db: D1Database,
  workspaceId: string,
  jobId: string,
): Promise<JobDetailsInterface> => {
  const row = await getJobRow(db, workspaceId, jobId);
  const [clientResult, propertyResult, crewResult, invoiceResult] = await db.batch<unknown>([
    db
      .prepare(
        'SELECT id, name, type, contact_name, email, phone FROM clients WHERE workspace_id = ?1 AND id = ?2',
      )
      .bind(workspaceId, row.client_id),
    db
      .prepare(
        `SELECT id, client_id, label, street, city, state, zip, area_sqft, photo FROM properties
         WHERE workspace_id = ?1 AND id = ?2`,
      )
      .bind(workspaceId, row.property_id),
    db
      .prepare('SELECT id, name, color FROM crews WHERE workspace_id = ?1 AND id = ?2')
      .bind(workspaceId, row.crew_id ?? ''),
    db
      .prepare(
        `SELECT i.id, i.number, i.total_cents, i.due_date, ${invoiceStatusSql('i')} AS status
         FROM invoices AS i WHERE i.workspace_id = ?1 AND i.job_id = ?2 ORDER BY i.id LIMIT 1`,
      )
      .bind(workspaceId, jobId),
  ]);
  const client = clientResult?.results[0] as JobClientRowInterface;
  const property = propertyResult?.results[0] as JobPropertyRowInterface;
  const crew =
    (crewResult?.results[0] as { id: string; name: string; color: string } | undefined) ?? null;
  const invoice = invoiceResult?.results[0] as JobInvoiceRowInterface | undefined;

  return {
    job: toJob(row),
    client: {
      id: client.id,
      name: client.name,
      type: client.type,
      contactName: client.contact_name,
      email: client.email,
      phone: client.phone,
    },
    property: {
      id: property.id,
      clientId: property.client_id,
      label: property.label,
      street: property.street,
      city: property.city,
      state: property.state,
      zip: property.zip,
      areaSqft: property.area_sqft,
      photo: property.photo,
    },
    crew,
    invoice: invoice
      ? {
          id: invoice.id,
          number: invoice.number,
          status: invoice.status,
          totalCents: invoice.total_cents,
          dueDate: invoice.due_date,
        }
      : null,
  };
};

/**
 * Checks client, property and crew ids and builds line items from the catalog, so names and
 * prices never come from the request. Prices already on the job are kept as they were, and so
 * are its services that were deactivated later; new lines take only active services.
 */
const resolveJobInput = async (
  db: D1Database,
  workspaceId: string,
  input: JobInputType,
  currentLineItems: LineItemInterface[] = [],
): Promise<ResolvedJobInputInterface> => {
  const serviceIds = input.lineItems.map((item) => item.serviceId);
  const [propertyResult, crewResult, servicesResult] = await db.batch<unknown>([
    db
      .prepare(
        `SELECT p.client_id, c.name AS client_name FROM properties AS p
         JOIN clients AS c ON c.workspace_id = p.workspace_id AND c.id = p.client_id
         WHERE p.workspace_id = ?1 AND p.id = ?2`,
      )
      .bind(workspaceId, input.propertyId),
    db
      .prepare('SELECT id FROM crews WHERE workspace_id = ?1 AND id = ?2')
      .bind(workspaceId, input.crewId ?? ''),
    db
      .prepare(
        `SELECT id, name, unit, unit_price_cents, is_active FROM services
         WHERE workspace_id = ?1 AND id IN (${toPlaceholders(serviceIds.length, 2)})`,
      )
      .bind(workspaceId, ...serviceIds),
  ]);
  const property = propertyResult?.results[0] as
    { client_id: string; client_name: string } | undefined;

  if (!property || property.client_id !== input.clientId) {
    throw fieldError('propertyId', 'Choose a property of this client');
  }

  if (input.crewId && !crewResult?.results[0]) {
    throw fieldError('crewId', 'Choose a crew from the list');
  }

  const services = new Map(
    ((servicesResult?.results ?? []) as CatalogServiceRowInterface[]).map((row) => [row.id, row]),
  );
  const currentPrices = new Map(
    currentLineItems.map((item) => [item.serviceId, item.unitPriceCents]),
  );

  const lineItems = input.lineItems.map((item, index) => {
    const service = services.get(item.serviceId);

    if (!service) {
      throw fieldError(`lineItems.${index}.serviceId`, 'Choose a service from the catalog');
    }

    if (!service.is_active && !currentPrices.has(service.id)) {
      throw fieldError(
        `lineItems.${index}.serviceId`,
        'This service is inactive. Choose another one',
      );
    }

    return {
      serviceId: service.id,
      name: service.name,
      unit: service.unit,
      quantity: item.quantity,
      unitPriceCents: currentPrices.get(service.id) ?? service.unit_price_cents,
    };
  });

  return { lineItems, clientName: property.client_name };
};

/**
 * Refuses a slot that overlaps other jobs of its crew with `SCHEDULE_OVERLAP` and the conflicts,
 * so the client can ask and send the request again with `allowOverlap`.
 */
const assertNoScheduleOverlap = async (
  db: D1Database,
  workspaceId: string,
  slot: ScheduleSlotInterface,
) => {
  if (!slot.crewId) {
    return;
  }

  const { results } = await db
    .prepare(CREW_DAY_JOBS_SQL)
    .bind(workspaceId, slot.crewId, slot.scheduledDate, slot.id ?? '')
    .all<CrewDayJobRowInterface>();
  const conflicts = findScheduleOverlaps(slot, results.map(toScheduledJobSlot));

  if (conflicts.length > 0) {
    const numbers = conflicts.map((job) => `#${job.number}`).join(', ');

    throw new ApiError(
      'SCHEDULE_OVERLAP',
      `The crew already has ${conflicts.length === 1 ? 'a job' : 'jobs'} at this time: ${numbers}.`,
      undefined,
      conflicts.map(toScheduleConflict),
    );
  }
};

/** An edit is checked only when it changes the crew, day or time, not for notes or prices. */
const isSlotChanged = (row: JobRowInterface, input: JobInputType): boolean =>
  row.crew_id !== input.crewId ||
  row.scheduled_date !== input.scheduledDate ||
  row.start_time !== input.startTime ||
  row.duration_minutes !== input.durationMinutes;

export const createJob = async (
  db: D1Database,
  workspaceId: string,
  input: JobInputType,
): Promise<JobDetailsInterface> => {
  const { lineItems, clientName } = await resolveJobInput(db, workspaceId, input);

  if (!input.allowOverlap) {
    await assertNoScheduleOverlap(db, workspaceId, input);
  }

  const jobId = createId('job');
  const now = nowIso();
  // A job with a crew is scheduled right away; without one it waits as New.
  const status: JobStatusType = input.crewId ? 'scheduled' : 'new';
  const history: JobStatusHistoryEntryInterface[] = [
    { status: 'new', at: now },
    ...(status === 'scheduled' ? [{ status, at: now }] : []),
  ];
  const numberRow = await db
    .prepare('SELECT COALESCE(MAX(number), 1000) + 1 AS next FROM jobs WHERE workspace_id = ?1')
    .bind(workspaceId)
    .first<{ next: number }>();
  const number = numberRow?.next ?? 1001;

  await db.batch([
    db
      .prepare(
        `INSERT INTO jobs (workspace_id, id, number, client_id, property_id, crew_id, title,
           scheduled_date, start_time, duration_minutes, status, priority, line_items, total_cents,
           notes, status_history, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?17)`,
      )
      .bind(
        workspaceId,
        jobId,
        number,
        input.clientId,
        input.propertyId,
        input.crewId,
        input.title,
        input.scheduledDate,
        input.startTime,
        input.durationMinutes,
        status,
        input.priority,
        JSON.stringify(lineItems),
        getTotalCents(lineItems),
        input.notes,
        JSON.stringify(history),
        now,
      ),
    buildActivityStatement(db, workspaceId, {
      type: 'job_created',
      entityType: 'job',
      entityId: jobId,
      message: `Job #${number} created for ${clientName}`,
    }),
  ]);

  return getJobDetails(db, workspaceId, jobId);
};

export const updateJob = async (
  db: D1Database,
  workspaceId: string,
  jobId: string,
  input: JobInputType,
): Promise<JobDetailsInterface> => {
  const row = await getJobRow(db, workspaceId, jobId);

  if (JOB_LOCKED_STATUSES.includes(row.status)) {
    throw new ApiError('CONFLICT', 'Completed and cancelled jobs cannot be edited.');
  }

  if (JOB_STATUSES_WITH_CREW.includes(row.status) && !input.crewId) {
    throw fieldError('crewId', 'A scheduled job needs a crew');
  }

  const { lineItems } = await resolveJobInput(db, workspaceId, input, toJob(row).lineItems);

  if (!input.allowOverlap && isSlotChanged(row, input)) {
    await assertNoScheduleOverlap(db, workspaceId, { ...input, id: jobId });
  }

  await db
    .prepare(
      `UPDATE jobs SET client_id = ?3, property_id = ?4, crew_id = ?5, title = ?6,
         scheduled_date = ?7, start_time = ?8, duration_minutes = ?9, priority = ?10,
         line_items = ?11, total_cents = ?12, notes = ?13, updated_at = ${NOW_SQL}
       WHERE workspace_id = ?1 AND id = ?2`,
    )
    .bind(
      workspaceId,
      jobId,
      input.clientId,
      input.propertyId,
      input.crewId,
      input.title,
      input.scheduledDate,
      input.startTime,
      input.durationMinutes,
      input.priority,
      JSON.stringify(lineItems),
      getTotalCents(lineItems),
      input.notes,
    )
    .run();

  return getJobDetails(db, workspaceId, jobId);
};

const getStatusChangeMessage = (
  current: JobStatusType,
  next: JobStatusType,
  hasCrew: boolean,
): string | null => {
  const error = getJobStatusChangeError(current, next, hasCrew);

  if (error === 'needs_crew') {
    return 'Assign a crew before scheduling this job.';
  }

  return error === 'not_allowed'
    ? `A ${STATUS_LABELS[current].toLowerCase()} job cannot be moved to ${STATUS_LABELS[next].toLowerCase()}.`
    : null;
};

const buildStatusUpdate = (
  db: D1Database,
  workspaceId: string,
  row: JobRowInterface,
  status: JobStatusType,
) => {
  const history = [...toJob(row).statusHistory, { status, at: nowIso() }];

  return [
    db
      .prepare(
        `UPDATE jobs SET status = ?3, status_history = ?4, updated_at = ${NOW_SQL}
         WHERE workspace_id = ?1 AND id = ?2`,
      )
      .bind(workspaceId, row.id, status, JSON.stringify(history)),
    buildActivityStatement(db, workspaceId, {
      type: 'job_status_changed',
      entityType: 'job',
      entityId: row.id,
      message: `Job #${row.number} marked as ${STATUS_LABELS[status]}`,
    }),
  ];
};

export const changeJobStatus = async (
  db: D1Database,
  workspaceId: string,
  jobId: string,
  status: JobStatusType,
): Promise<JobDetailsInterface> => {
  const row = await getJobRow(db, workspaceId, jobId);
  const message = getStatusChangeMessage(row.status, status, Boolean(row.crew_id));

  if (message) {
    throw new ApiError('CONFLICT', message);
  }

  await db.batch(buildStatusUpdate(db, workspaceId, row, status));

  return getJobDetails(db, workspaceId, jobId);
};

/**
 * Moves a job to another day and crew, keeping its start time. A new job moved onto a crew is
 * scheduled; finished jobs and unassigning a scheduled job are refused.
 */
export const moveJob = async (
  db: D1Database,
  workspaceId: string,
  jobId: string,
  input: JobScheduleInputType,
): Promise<JobDetailsInterface> => {
  const row = await getJobRow(db, workspaceId, jobId);
  const moveError = getJobMoveError(row.status, input.crewId);

  if (moveError) {
    throw new ApiError('CONFLICT', JOB_MOVE_ERROR_MESSAGES[moveError]);
  }

  if (row.scheduled_date === input.scheduledDate && row.crew_id === input.crewId) {
    return getJobDetails(db, workspaceId, jobId);
  }

  const crew = input.crewId
    ? await db
        .prepare('SELECT name FROM crews WHERE workspace_id = ?1 AND id = ?2')
        .bind(workspaceId, input.crewId)
        .first<{ name: string }>()
    : null;

  if (input.crewId && !crew) {
    throw fieldError('crewId', 'Choose a crew from the list');
  }

  if (!input.allowOverlap) {
    await assertNoScheduleOverlap(db, workspaceId, {
      id: jobId,
      crewId: input.crewId,
      scheduledDate: input.scheduledDate,
      startTime: row.start_time,
      durationMinutes: row.duration_minutes,
    });
  }

  const status = getMovedJobStatus(row.status, input.crewId);
  const history =
    status === row.status
      ? toJob(row).statusHistory
      : [...toJob(row).statusHistory, { status, at: nowIso() }];
  const target = `${MOVE_DATE_FORMAT.format(new Date(`${input.scheduledDate}T00:00:00Z`))} · ${crew?.name ?? 'Unassigned'}`;
  const message =
    status === row.status
      ? `Job #${row.number} moved to ${target}`
      : `Job #${row.number} scheduled for ${target}`;

  await db.batch([
    db
      .prepare(
        `UPDATE jobs SET scheduled_date = ?3, crew_id = ?4, status = ?5, status_history = ?6,
           updated_at = ${NOW_SQL}
         WHERE workspace_id = ?1 AND id = ?2`,
      )
      .bind(workspaceId, jobId, input.scheduledDate, input.crewId, status, JSON.stringify(history)),
    buildActivityStatement(db, workspaceId, {
      type: 'job_rescheduled',
      entityType: 'job',
      entityId: jobId,
      message,
    }),
  ]);

  return getJobDetails(db, workspaceId, jobId);
};

/**
 * Applies the action to every job it fits; the rest are reported as skipped. A new job that gets a
 * crew is scheduled, as in the job form and on the schedule.
 */
/** The same check for a bulk crew change; the conflicts are the changed jobs that overlap. */
const assertNoBulkOverlap = async (
  db: D1Database,
  workspaceId: string,
  crewId: string,
  changedRows: JobRowInterface[],
) => {
  if (changedRows.length === 0) {
    return;
  }

  const ids = changedRows.map((row) => row.id);
  const dates = [...new Set(changedRows.map((row) => row.scheduled_date))];
  const { results } = await db
    .prepare(BULK_CREW_JOBS_SQL)
    .bind(workspaceId, crewId, JSON.stringify(dates), JSON.stringify(ids))
    .all<CrewDayJobRowInterface>();
  const conflicts = findBulkOverlaps(results, new Set(ids), crewId);

  if (conflicts.length > 0) {
    const numbers = conflicts.map((job) => `#${job.number}`).join(', ');

    throw new ApiError(
      'SCHEDULE_OVERLAP',
      `Jobs of the crew would overlap: ${numbers}.`,
      undefined,
      conflicts,
    );
  }
};

export const bulkUpdateJobs = async (
  db: D1Database,
  workspaceId: string,
  input: JobsBulkInputType,
): Promise<BulkJobsResultInterface> => {
  const { results } = await db
    .prepare(
      `SELECT ${JOB_COLUMNS_SQL} FROM jobs AS j
       WHERE j.workspace_id = ?1 AND j.id IN (SELECT value FROM json_each(?2))`,
    )
    // One parameter: D1 takes at most 100, and up to 100 jobs may be selected.
    .bind(workspaceId, JSON.stringify(input.jobIds))
    .all<JobRowInterface>();
  const skipped: BulkJobsSkippedInterface[] = [];
  const statements: D1PreparedStatement[] = [];
  const crewChangedRows: JobRowInterface[] = [];
  let scheduledCount = 0;

  if (input.action === 'assign_crew' && input.crewId) {
    const crew = await db
      .prepare('SELECT id FROM crews WHERE workspace_id = ?1 AND id = ?2')
      .bind(workspaceId, input.crewId)
      .first();

    if (!crew) {
      throw fieldError('crewId', 'Choose a crew from the list');
    }
  }

  results.forEach((row) => {
    const skip = (reason: string) => skipped.push({ id: row.id, number: row.number, reason });

    if (input.action === 'assign_crew') {
      if (JOB_LOCKED_STATUSES.includes(row.status)) {
        skip(`${STATUS_LABELS[row.status]} jobs cannot be changed`);
      } else if (!input.crewId && JOB_STATUSES_WITH_CREW.includes(row.status)) {
        skip('A scheduled job needs a crew');
      } else if (row.crew_id !== input.crewId) {
        crewChangedRows.push(row);

        const status = getMovedJobStatus(row.status, input.crewId);

        statements.push(
          db
            .prepare(
              `UPDATE jobs SET crew_id = ?3, updated_at = ${NOW_SQL}
               WHERE workspace_id = ?1 AND id = ?2`,
            )
            .bind(workspaceId, row.id, input.crewId),
        );

        if (status !== row.status) {
          statements.push(...buildStatusUpdate(db, workspaceId, row, status));
          scheduledCount += 1;
        }
      }

      return;
    }

    if (row.status === input.status) {
      return;
    }

    const message = getStatusChangeMessage(row.status, input.status, Boolean(row.crew_id));

    if (message) {
      skip(message);
    } else {
      statements.push(...buildStatusUpdate(db, workspaceId, row, input.status));
    }
  });

  if (input.action === 'assign_crew' && input.crewId && !input.allowOverlap) {
    await assertNoBulkOverlap(db, workspaceId, input.crewId, crewChangedRows);
  }

  if (statements.length > 0) {
    await db.batch(statements);
  }

  const updatedIds = new Set(results.map((row) => row.id));
  skipped.forEach((item) => updatedIds.delete(item.id));

  return { updatedCount: updatedIds.size, scheduledCount, skipped };
};
