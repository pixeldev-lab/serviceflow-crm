import type { InvoicesListQueryType } from '@shared/schemas';
import type { InvoiceListItemInterface } from '@shared/types';

import { type CsvColumnInterface, invoiceStatusSql, toCsvAmount, toEnumLabel } from '../../helpers';

export const FIRST_INVOICE_NUMBER = 2001;

/** Days counted as "paid recently" in the summary, today included. */
export const PAID_RECENTLY_DAYS = 30;

export const INVOICE_STATUS_SQL = invoiceStatusSql('i');

export const INVOICE_COLUMNS_SQL = `i.id, i.number, i.job_id, i.client_id, i.issue_date, i.due_date,
  i.subtotal_cents, i.tax_cents, i.total_cents, ${INVOICE_STATUS_SQL} AS status,
  i.status AS stored_status, i.sent_at, i.paid_at, i.created_at`;

/** Clients and jobs are primary-key lookups. The first `?` is the workspace id. */
export const INVOICE_LIST_FROM_SQL = `
  FROM invoices AS i
  JOIN clients AS c ON c.workspace_id = i.workspace_id AND c.id = i.client_id
  JOIN jobs AS j ON j.workspace_id = i.workspace_id AND j.id = i.job_id`;

export const INVOICE_LIST_SELECT_SQL = `SELECT ${INVOICE_COLUMNS_SQL},
  c.name AS client_name, c.type AS client_type, j.number AS job_number, j.title AS job_title`;

export const INVOICE_DETAILS_SQL = `SELECT ${INVOICE_COLUMNS_SQL}, i.line_items, i.note,
    c.name AS client_name, c.type AS client_type, c.contact_name, c.email, c.phone,
    j.number AS job_number, j.title AS job_title, j.scheduled_date,
    p.label AS property_label, p.street, p.city, p.state, p.zip
  ${INVOICE_LIST_FROM_SQL}
  JOIN properties AS p ON p.workspace_id = j.workspace_id AND p.id = j.property_id
  WHERE i.workspace_id = ?1 AND i.id = ?2`;

const INVOICE_NUMBER_SQL = 'CAST(SUBSTR(i.number, 5) AS INTEGER)';

/** `{dir}` is replaced with ASC or DESC; the number breaks ties so pages never overlap. */
export const INVOICE_SORT_SQL: Record<InvoicesListQueryType['sortBy'], string> = {
  // What to collect from the longest overdue, what to send, then the payments from the latest.
  unpaidFirst: `CASE i.status WHEN 'sent' THEN 1 WHEN 'draft' THEN 2 ELSE 3 END,
    CASE WHEN i.status = 'sent' THEN i.due_date END,
    CASE WHEN i.status = 'sent' THEN ${INVOICE_NUMBER_SQL} END,
    i.paid_at DESC, ${INVOICE_NUMBER_SQL} DESC`,
  issueDate: 'i.issue_date {dir}',
  dueDate: 'i.due_date {dir}',
  number: `${INVOICE_NUMBER_SQL} {dir}`,
  totalCents: 'i.total_cents {dir}',
};

export const INVOICE_TIEBREAK_SQL = INVOICE_NUMBER_SQL;

/** One pass over the workspace invoices. `paid_at` is a datetime, compared as text. */
export const INVOICE_SUMMARY_SQL = `SELECT
    COALESCE(SUM(CASE WHEN i.status = 'sent' THEN i.total_cents END), 0) AS outstanding_cents,
    COUNT(CASE WHEN i.status = 'sent' THEN 1 END) AS outstanding_count,
    COALESCE(SUM(CASE WHEN ${INVOICE_STATUS_SQL} = 'overdue' THEN i.total_cents END), 0) AS overdue_cents,
    COUNT(CASE WHEN ${INVOICE_STATUS_SQL} = 'overdue' THEN 1 END) AS overdue_count,
    COALESCE(SUM(CASE WHEN i.status = 'paid' AND i.paid_at >= ?2 THEN i.total_cents END), 0)
      AS paid_recently_cents,
    COUNT(CASE WHEN i.status = 'paid' AND i.paid_at >= ?2 THEN 1 END) AS paid_recently_count,
    COALESCE(SUM(CASE WHEN i.status = 'draft' THEN i.total_cents END), 0) AS draft_cents,
    COUNT(CASE WHEN i.status = 'draft' THEN 1 END) AS draft_count
  FROM invoices AS i WHERE i.workspace_id = ?1`;

export const NOW_SQL = "strftime('%Y-%m-%dT%H:%M:%SZ', 'now')";

/** Columns of `GET /api/invoices/export`; the status includes the derived Overdue. */
export const INVOICE_CSV_COLUMNS: CsvColumnInterface<InvoiceListItemInterface>[] = [
  { header: 'Invoice', value: (invoice) => invoice.number },
  { header: 'Client', value: (invoice) => invoice.clientName },
  { header: 'Job #', value: (invoice) => invoice.jobNumber },
  { header: 'Job title', value: (invoice) => invoice.jobTitle },
  { header: 'Issue date', value: (invoice) => invoice.issueDate },
  { header: 'Due date', value: (invoice) => invoice.dueDate },
  { header: 'Status', value: (invoice) => toEnumLabel(invoice.status) },
  { header: 'Subtotal (USD)', value: (invoice) => toCsvAmount(invoice.subtotalCents) },
  { header: 'Tax (USD)', value: (invoice) => toCsvAmount(invoice.taxCents) },
  { header: 'Total (USD)', value: (invoice) => toCsvAmount(invoice.totalCents) },
  { header: 'Sent at (UTC)', value: (invoice) => invoice.sentAt },
  { header: 'Paid date', value: (invoice) => invoice.paidAt },
];
