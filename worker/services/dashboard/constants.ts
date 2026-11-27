import { invoiceStatusSql } from '../../helpers';
import { JOB_LIST_FROM_SQL, JOB_LIST_SELECT_SQL, OPEN_JOB_SQL } from '../jobs';

const INVOICE_STATUS_SQL = invoiceStatusSql('i');

/** Months in the revenue trend and the category donut, the current month included. */
export const REVENUE_PERIOD_MONTHS = 6;

/** Days of the average job value window, today included. */
export const AVERAGE_JOB_VALUE_DAYS = 30;

export const RECENT_ACTIVITY_LIMIT = 8;

const PAID_BETWEEN = (from: string, to: string) =>
  `i.status = 'paid' AND date(i.paid_at) BETWEEN ${from} AND ${to}`;

/**
 * One pass over the invoices: ?2…?3 current month to today, ?4…?5 the same days of last month;
 * overdue and drafts also feed "Needs attention".
 */
export const DASHBOARD_INVOICE_KPIS_SQL = `SELECT
    COALESCE(SUM(CASE WHEN ${PAID_BETWEEN('?2', '?3')} THEN i.total_cents END), 0) AS revenue_cents,
    COUNT(CASE WHEN ${PAID_BETWEEN('?2', '?3')} THEN 1 END) AS revenue_count,
    COALESCE(SUM(CASE WHEN ${PAID_BETWEEN('?4', '?5')} THEN i.total_cents END), 0)
      AS previous_revenue_cents,
    COALESCE(SUM(CASE WHEN ${INVOICE_STATUS_SQL} = 'overdue' THEN i.total_cents END), 0) AS overdue_cents,
    COUNT(CASE WHEN ${INVOICE_STATUS_SQL} = 'overdue' THEN 1 END) AS overdue_count,
    MIN(CASE WHEN ${INVOICE_STATUS_SQL} = 'overdue' THEN i.due_date END) AS oldest_overdue_due_date,
    COUNT(CASE WHEN i.status = 'draft' THEN 1 END) AS draft_count
  FROM invoices AS i WHERE i.workspace_id = ?1`;

const COMPLETED_BETWEEN = (from: string, to: string) =>
  `j.status = 'completed' AND j.scheduled_date BETWEEN ${from} AND ${to}`;

const MONTH_STATUS_COUNT = (status: string) =>
  `COUNT(CASE WHEN j.scheduled_date BETWEEN ?6 AND ?7 AND j.status = '${status}' THEN 1 END)
    AS month_${status}_count`;

/**
 * One pass over the jobs: open jobs, average value of jobs completed in ?2…?3 (previous window
 * ?4…?5), status counts of the current month ?6…?7 and the "Needs attention" counts (?8 today).
 * Invoiced jobs are grouped once, as in the jobs list, so no invoice is read per job.
 */
export const DASHBOARD_JOB_KPIS_SQL = `SELECT
    COUNT(CASE WHEN ${OPEN_JOB_SQL} THEN 1 END) AS open_count,
    COUNT(CASE WHEN ${OPEN_JOB_SQL} AND j.crew_id IS NULL THEN 1 END) AS open_unassigned_count,
    MIN(CASE WHEN ${OPEN_JOB_SQL} AND j.crew_id IS NULL THEN j.scheduled_date END)
      AS earliest_unassigned_date,
    COUNT(CASE WHEN ${OPEN_JOB_SQL} AND j.scheduled_date < ?8 THEN 1 END) AS past_open_count,
    COUNT(CASE WHEN j.status = 'completed' AND inv.job_id IS NULL THEN 1 END) AS uninvoiced_count,
    COALESCE(ROUND(AVG(CASE WHEN ${COMPLETED_BETWEEN('?2', '?3')} THEN j.total_cents END)), 0)
      AS average_cents,
    COUNT(CASE WHEN ${COMPLETED_BETWEEN('?2', '?3')} THEN 1 END) AS completed_count,
    COALESCE(ROUND(AVG(CASE WHEN ${COMPLETED_BETWEEN('?4', '?5')} THEN j.total_cents END)), 0)
      AS previous_average_cents,
    ${MONTH_STATUS_COUNT('new')},
    ${MONTH_STATUS_COUNT('scheduled')},
    ${MONTH_STATUS_COUNT('in_progress')},
    ${MONTH_STATUS_COUNT('completed')},
    ${MONTH_STATUS_COUNT('cancelled')}
  FROM jobs AS j
  LEFT JOIN (SELECT DISTINCT job_id FROM invoices WHERE workspace_id = ?1) AS inv
    ON inv.job_id = j.id
  WHERE j.workspace_id = ?1`;

/** Paid invoices since ?2 by month of payment. `paid_at` is a datetime, compared as text. */
export const DASHBOARD_REVENUE_BY_MONTH_SQL = `SELECT SUBSTR(i.paid_at, 1, 7) AS month,
    SUM(i.total_cents) AS amount_cents, COUNT(*) AS count
  FROM invoices AS i
  WHERE i.workspace_id = ?1 AND i.status = 'paid' AND i.paid_at >= ?2
  GROUP BY month`;

/**
 * Line items of invoices paid since ?2 by service category. Each line gets its share of the
 * invoice total (tax included), so the categories add up to the monthly revenue.
 * `CROSS JOIN` keeps the join order: each line looks its service up by the primary key. With a
 * plain join SQLite read the whole catalog for every invoice.
 */
export const DASHBOARD_REVENUE_BY_CATEGORY_SQL = `SELECT s.category,
    ROUND(SUM(
      json_extract(li.value, '$.quantity') * json_extract(li.value, '$.unitPriceCents')
        * i.total_cents * 1.0 / i.subtotal_cents
    )) AS amount_cents
  FROM invoices AS i
  CROSS JOIN json_each(i.line_items) AS li
  CROSS JOIN services AS s
    ON s.workspace_id = i.workspace_id AND s.id = json_extract(li.value, '$.serviceId')
  WHERE i.workspace_id = ?1 AND i.status = 'paid' AND i.paid_at >= ?2 AND i.subtotal_cents > 0
  GROUP BY s.category`;

export const DASHBOARD_TODAY_JOBS_SQL = `${JOB_LIST_SELECT_SQL} ${JOB_LIST_FROM_SQL}
  WHERE j.workspace_id = ?1 AND j.scheduled_date = ?2 AND j.status <> 'cancelled'
  ORDER BY j.start_time, j.number`;

/** Events written in one batch share a timestamp; `rowid` keeps their insertion order. */
export const DASHBOARD_RECENT_ACTIVITY_SQL = `SELECT id, type, entity_type, entity_id, message,
    created_at
  FROM activities WHERE workspace_id = ?1
  ORDER BY created_at DESC, rowid DESC LIMIT ${RECENT_ACTIVITY_LIMIT}`;
