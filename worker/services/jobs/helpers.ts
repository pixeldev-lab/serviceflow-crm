import { UNASSIGNED_CREW_ID } from '@shared/schemas';
import type { JobsListQueryType } from '@shared/schemas';
import { findScheduleOverlaps, type ScheduledJobSlotInterface } from '@shared/helpers';
import type {
  BulkScheduleConflictInterface,
  JobInterface,
  JobListItemInterface,
  JobPhotosInterface,
  JobStatusHistoryEntryInterface,
  LineItemInterface,
  ScheduleConflictInterface,
} from '@shared/types';

import { containsSql, parseJsonArray, toPlaceholders } from '../../helpers';
import { JOB_SORT_SQL } from './constants';
import type {
  CrewDayJobRowInterface,
  JobListRowInterface,
  JobRowInterface,
  JobsWhereInterface,
} from './types';

export const parseJobPhotos = (value: string): JobPhotosInterface => {
  const parsed = JSON.parse(value) as Partial<JobPhotosInterface>;

  return { before: parsed.before ?? [], after: parsed.after ?? [] };
};

export const toJob = (row: JobRowInterface): JobInterface => ({
  id: row.id,
  number: row.number,
  clientId: row.client_id,
  propertyId: row.property_id,
  crewId: row.crew_id,
  title: row.title,
  scheduledDate: row.scheduled_date,
  startTime: row.start_time,
  durationMinutes: row.duration_minutes,
  status: row.status,
  priority: row.priority,
  lineItems: parseJsonArray<LineItemInterface>(row.line_items),
  totalCents: row.total_cents,
  notes: row.notes,
  photos: parseJobPhotos(row.photos),
  statusHistory: parseJsonArray<JobStatusHistoryEntryInterface>(row.status_history),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const toJobListItem = (row: JobListRowInterface): JobListItemInterface => ({
  ...toJob(row),
  clientName: row.client_name,
  clientType: row.client_type,
  propertyLabel: row.property_label,
  propertyCity: row.property_city,
  crewName: row.crew_name,
  crewColor: row.crew_color,
  invoiceId: row.invoice_id,
});

/** WHERE clause for the list; parameters follow the workspace id (?1). */
export const buildJobsWhere = (query: JobsListQueryType): JobsWhereInterface => {
  const conditions = ['j.workspace_id = ?1'];
  const params: (string | number)[] = [];
  const addParam = (value: string | number) => {
    params.push(value);

    return `?${params.length + 1}`;
  };
  const addList = (values: readonly string[]) => {
    const start = params.length + 2;
    params.push(...values);

    return toPlaceholders(values.length, start);
  };

  if (query.search) {
    conditions.push(
      containsSql(
        ['j.title', 'c.name', 'CAST(j.number AS TEXT)', 'p.city'],
        addParam(query.search.replace(/^#/, '')),
      ),
    );
  }

  if (query.status.length > 0) {
    conditions.push(`j.status IN (${addList(query.status)})`);
  }

  if (query.priority.length > 0) {
    conditions.push(`j.priority IN (${addList(query.priority)})`);
  }

  if (query.crewId.length > 0) {
    const crewIds = query.crewId.filter((id) => id !== UNASSIGNED_CREW_ID);
    const crewConditions = [
      ...(crewIds.length > 0 ? [`j.crew_id IN (${addList(crewIds)})`] : []),
      ...(query.crewId.includes(UNASSIGNED_CREW_ID) ? ['j.crew_id IS NULL'] : []),
    ];
    conditions.push(`(${crewConditions.join(' OR ')})`);
  }

  if (query.dateFrom) {
    conditions.push(`j.scheduled_date >= ${addParam(query.dateFrom)}`);
  }

  if (query.dateTo) {
    conditions.push(`j.scheduled_date <= ${addParam(query.dateTo)}`);
  }

  // `inv` is the grouped invoices of JOB_LIST_FROM_SQL.
  if (query.invoice) {
    conditions.push(`inv.invoice_id IS ${query.invoice === 'none' ? 'NULL' : 'NOT NULL'}`);
  }

  return { sql: `WHERE ${conditions.join(' AND ')}`, params };
};

export const buildJobsOrderBy = (query: JobsListQueryType): string => {
  const direction = query.sortOrder === 'desc' ? 'DESC' : 'ASC';

  return `ORDER BY ${JOB_SORT_SQL[query.sortBy].replaceAll('{dir}', direction)}, j.id ${direction}`;
};

export const getTotalCents = (lineItems: LineItemInterface[]): number =>
  Math.round(lineItems.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0));

export const toScheduledJobSlot = (
  row: CrewDayJobRowInterface,
): ScheduledJobSlotInterface & ScheduleConflictInterface => ({
  id: row.id,
  number: row.number,
  status: row.status,
  crewId: row.crew_id,
  scheduledDate: row.scheduled_date,
  startTime: row.start_time,
  durationMinutes: row.duration_minutes,
  clientName: row.client_name,
  title: row.title,
});

/**
 * The changed jobs that would overlap another job of the crew, its own or another changed one, by
 * date and start time.
 */
export const findBulkOverlaps = (
  rows: CrewDayJobRowInterface[],
  changedIds: ReadonlySet<string>,
  crewId: string,
): BulkScheduleConflictInterface[] => {
  const jobs = rows.map((row) => ({ ...toScheduledJobSlot(row), crewId }));

  return jobs
    .filter((job) => changedIds.has(job.id))
    .map((job) => ({
      ...toScheduleConflict(job),
      scheduledDate: job.scheduledDate,
      overlapsWith: findScheduleOverlaps(job, jobs).map((other) => other.number),
    }))
    .filter((conflict) => conflict.overlapsWith.length > 0)
    .sort(
      (first, second) =>
        first.scheduledDate.localeCompare(second.scheduledDate) ||
        first.startTime.localeCompare(second.startTime) ||
        first.number - second.number,
    );
};

export const toScheduleConflict = (job: ScheduleConflictInterface): ScheduleConflictInterface => ({
  id: job.id,
  number: job.number,
  clientName: job.clientName,
  title: job.title,
  startTime: job.startTime,
  durationMinutes: job.durationMinutes,
});
