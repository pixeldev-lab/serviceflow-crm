import type { JobsListQueryType } from '@shared/schemas';
import type { JobListItemInterface } from '@shared/types';

import { type CsvColumnInterface, toCsvAmount, toEnumLabel } from '../../helpers';

export const JOB_COLUMNS_SQL = `j.id, j.number, j.client_id, j.property_id, j.crew_id, j.title,
  j.scheduled_date, j.start_time, j.duration_minutes, j.status, j.priority, j.line_items,
  j.total_cents, j.notes, j.photos, j.status_history, j.created_at, j.updated_at`;

/** Clients, properties and crews are primary-key lookups; invoices are grouped once. */
export const JOB_LIST_FROM_SQL = `
  FROM jobs AS j
  JOIN clients AS c ON c.workspace_id = j.workspace_id AND c.id = j.client_id
  JOIN properties AS p ON p.workspace_id = j.workspace_id AND p.id = j.property_id
  LEFT JOIN crews AS cr ON cr.workspace_id = j.workspace_id AND cr.id = j.crew_id
  LEFT JOIN (
    SELECT job_id, MIN(id) AS invoice_id FROM invoices WHERE workspace_id = ?1 GROUP BY job_id
  ) AS inv ON inv.job_id = j.id`;

export const JOB_LIST_SELECT_SQL = `SELECT ${JOB_COLUMNS_SQL},
  c.name AS client_name, c.type AS client_type, p.label AS property_label,
  p.city AS property_city, cr.name AS crew_name, cr.color AS crew_color, inv.invoice_id`;

const STATUS_ORDER_SQL = `CASE j.status WHEN 'new' THEN 1 WHEN 'scheduled' THEN 2
  WHEN 'in_progress' THEN 3 WHEN 'completed' THEN 4 ELSE 5 END`;

const PRIORITY_ORDER_SQL = `CASE j.priority WHEN 'high' THEN 3 WHEN 'medium' THEN 2 ELSE 1 END`;

/** Work still to be done; completed and cancelled jobs are finished. */
export const OPEN_JOB_SQL = "j.status IN ('new', 'scheduled', 'in_progress')";

/** `{dir}` is replaced with ASC or DESC; `j.id` breaks ties so pages never overlap. */
export const JOB_SORT_SQL: Record<JobsListQueryType['sortBy'], string> = {
  // Like the board's columns: open jobs from the earliest date, finished ones from the latest.
  openFirst: `${OPEN_JOB_SQL} DESC,
    CASE WHEN ${OPEN_JOB_SQL} THEN j.scheduled_date || j.start_time || j.id END,
    j.scheduled_date DESC, j.start_time DESC`,
  scheduledDate: 'j.scheduled_date {dir}, j.start_time {dir}',
  number: 'j.number {dir}',
  clientName: 'c.name COLLATE NOCASE {dir}',
  status: `${STATUS_ORDER_SQL} {dir}`,
  priority: `${PRIORITY_ORDER_SQL} {dir}`,
  totalCents: 'j.total_cents {dir}',
};

/** Other jobs of a crew on one day (`?2` crew, `?3` date, `?4` the job itself or ''). */
export const CREW_DAY_JOBS_SQL = `SELECT j.id, j.number, j.crew_id, j.scheduled_date, j.start_time,
    j.duration_minutes, j.status, j.title, c.name AS client_name
  FROM jobs AS j
  JOIN clients AS c ON c.workspace_id = j.workspace_id AND c.id = j.client_id
  WHERE j.workspace_id = ?1 AND j.crew_id = ?2 AND j.scheduled_date = ?3 AND j.id != ?4
    AND j.status != 'cancelled'`;

/**
 * For a bulk crew change: jobs of the crew (`?2`) on the days (`?3`, JSON) and the changed jobs
 * themselves (`?4`, JSON).
 */
export const BULK_CREW_JOBS_SQL = `SELECT j.id, j.number, j.crew_id, j.scheduled_date, j.start_time,
    j.duration_minutes, j.status, j.title, c.name AS client_name
  FROM jobs AS j
  JOIN clients AS c ON c.workspace_id = j.workspace_id AND c.id = j.client_id
  WHERE j.workspace_id = ?1 AND j.status != 'cancelled'
    AND ((j.crew_id = ?2 AND j.scheduled_date IN (SELECT value FROM json_each(?3)))
      OR j.id IN (SELECT value FROM json_each(?4)))`;

export const NOW_SQL = "strftime('%Y-%m-%dT%H:%M:%SZ', 'now')";

/** Columns of `GET /api/jobs/export`, in the order of the jobs table. */
export const JOB_CSV_COLUMNS: CsvColumnInterface<JobListItemInterface>[] = [
  { header: 'Job #', value: (job) => job.number },
  { header: 'Title', value: (job) => job.title },
  { header: 'Client', value: (job) => job.clientName },
  { header: 'Client type', value: (job) => toEnumLabel(job.clientType) },
  { header: 'Property', value: (job) => job.propertyLabel },
  { header: 'City', value: (job) => job.propertyCity },
  { header: 'Date', value: (job) => job.scheduledDate },
  { header: 'Start', value: (job) => job.startTime },
  { header: 'Duration (min)', value: (job) => job.durationMinutes },
  { header: 'Crew', value: (job) => job.crewName ?? 'Unassigned' },
  { header: 'Status', value: (job) => toEnumLabel(job.status) },
  { header: 'Priority', value: (job) => toEnumLabel(job.priority) },
  { header: 'Total before tax (USD)', value: (job) => toCsvAmount(job.totalCents) },
];
