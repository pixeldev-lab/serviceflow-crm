import { addDays, getTodayUtc, isValidDate } from '@shared/helpers';
import type { InvoicePaymentInputType, InvoicesListQueryType } from '@shared/schemas';
import type {
  InvoiceDetailsInterface,
  InvoiceListItemInterface,
  InvoicesSummaryInterface,
  PaginatedResponseInterface,
} from '@shared/types';

import { ApiError, createId } from '../../helpers';
import { buildActivityStatement } from '../activity';
import {
  FIRST_INVOICE_NUMBER,
  INVOICE_DETAILS_SQL,
  INVOICE_LIST_FROM_SQL,
  INVOICE_LIST_SELECT_SQL,
  INVOICE_SUMMARY_SQL,
  NOW_SQL,
  PAID_RECENTLY_DAYS,
} from './constants';
import {
  buildInvoicesOrderBy,
  buildInvoicesWhere,
  formatMoney,
  toInvoiceDetails,
  toInvoiceListItem,
} from './helpers';
import type {
  CompanyRowInterface,
  InvoiceDetailsRowInterface,
  InvoiceJobRowInterface,
  InvoiceListRowInterface,
  InvoiceSummaryRowInterface,
} from './types';

const COMPANY_SQL = `SELECT name, email, phone, website, address, tax_rate_bps, payment_terms_days
  FROM company_profiles WHERE workspace_id = ?1`;

const paymentDateError = (message: string) =>
  new ApiError('VALIDATION_ERROR', 'Some fields are invalid.', [{ path: 'paidDate', message }]);

export const listInvoices = async (
  db: D1Database,
  workspaceId: string,
  query: InvoicesListQueryType,
): Promise<PaginatedResponseInterface<InvoiceListItemInterface>> => {
  const where = buildInvoicesWhere(query);
  const limitIndex = where.params.length + 2;
  const [countResult, pageResult] = await db.batch<unknown>([
    db
      .prepare(`SELECT COUNT(*) AS total ${INVOICE_LIST_FROM_SQL} ${where.sql}`)
      .bind(workspaceId, ...where.params),
    db
      .prepare(
        `${INVOICE_LIST_SELECT_SQL} ${INVOICE_LIST_FROM_SQL} ${where.sql} ${buildInvoicesOrderBy(query)}
         LIMIT ?${limitIndex} OFFSET ?${limitIndex + 1}`,
      )
      .bind(workspaceId, ...where.params, query.pageSize, (query.page - 1) * query.pageSize),
  ]);
  const total = (countResult?.results[0] as { total: number } | undefined)?.total ?? 0;
  const rows = (pageResult?.results ?? []) as InvoiceListRowInterface[];

  return { items: rows.map(toInvoiceListItem), total, page: query.page, pageSize: query.pageSize };
};

export const getInvoicesSummary = async (
  db: D1Database,
  workspaceId: string,
): Promise<InvoicesSummaryInterface> => {
  const since = addDays(getTodayUtc(), -(PAID_RECENTLY_DAYS - 1));
  const row = await db
    .prepare(INVOICE_SUMMARY_SQL)
    .bind(workspaceId, since)
    .first<InvoiceSummaryRowInterface>();

  return {
    outstanding: { amountCents: row?.outstanding_cents ?? 0, count: row?.outstanding_count ?? 0 },
    overdue: { amountCents: row?.overdue_cents ?? 0, count: row?.overdue_count ?? 0 },
    paidRecently: {
      amountCents: row?.paid_recently_cents ?? 0,
      count: row?.paid_recently_count ?? 0,
    },
    draft: { amountCents: row?.draft_cents ?? 0, count: row?.draft_count ?? 0 },
  };
};

const getInvoiceRow = async (db: D1Database, workspaceId: string, invoiceId: string) => {
  const [invoiceResult, companyResult] = await db.batch<unknown>([
    db.prepare(INVOICE_DETAILS_SQL).bind(workspaceId, invoiceId),
    db.prepare(COMPANY_SQL).bind(workspaceId),
  ]);
  const row = invoiceResult?.results[0] as InvoiceDetailsRowInterface | undefined;
  const company = companyResult?.results[0] as CompanyRowInterface | undefined;

  if (!row || !company) {
    throw new ApiError('NOT_FOUND', 'Invoice not found.');
  }

  return { row, company };
};

export const getInvoiceDetails = async (
  db: D1Database,
  workspaceId: string,
  invoiceId: string,
): Promise<InvoiceDetailsInterface> => {
  const { row, company } = await getInvoiceRow(db, workspaceId, invoiceId);

  return toInvoiceDetails(row, company);
};

/** Creates a draft from a completed job: line items copied, tax and due date from the company. */
export const createInvoice = async (
  db: D1Database,
  workspaceId: string,
  jobId: string,
): Promise<InvoiceDetailsInterface> => {
  const [jobResult, companyResult, existingResult, numberResult] = await db.batch<unknown>([
    db
      .prepare(
        `SELECT j.id, j.number, j.client_id, c.name AS client_name, j.status, j.line_items,
           j.total_cents
         FROM jobs AS j JOIN clients AS c ON c.workspace_id = j.workspace_id AND c.id = j.client_id
         WHERE j.workspace_id = ?1 AND j.id = ?2`,
      )
      .bind(workspaceId, jobId),
    db.prepare(COMPANY_SQL).bind(workspaceId),
    db
      .prepare('SELECT number FROM invoices WHERE workspace_id = ?1 AND job_id = ?2 LIMIT 1')
      .bind(workspaceId, jobId),
    db
      .prepare(
        `SELECT COALESCE(MAX(CAST(SUBSTR(number, 5) AS INTEGER)), ?2 - 1) + 1 AS next
         FROM invoices WHERE workspace_id = ?1`,
      )
      .bind(workspaceId, FIRST_INVOICE_NUMBER),
  ]);
  const job = jobResult?.results[0] as InvoiceJobRowInterface | undefined;
  const company = companyResult?.results[0] as CompanyRowInterface | undefined;
  const existing = existingResult?.results[0] as { number: string } | undefined;
  const next = (numberResult?.results[0] as { next: number } | undefined)?.next;

  if (!job || !company) {
    throw new ApiError('NOT_FOUND', 'Job not found.');
  }

  if (existing) {
    throw new ApiError('CONFLICT', `Job #${job.number} already has invoice ${existing.number}.`);
  }

  if (job.status !== 'completed') {
    throw new ApiError('CONFLICT', 'Only completed jobs can be invoiced.');
  }

  const invoiceId = createId('inv');
  const number = `INV-${next ?? FIRST_INVOICE_NUMBER}`;
  const issueDate = getTodayUtc();
  const subtotalCents = job.total_cents;
  const taxCents = Math.round((subtotalCents * company.tax_rate_bps) / 10_000);

  // The NOT EXISTS guard keeps one invoice per job even if two requests race.
  const [insertResult] = await db.batch([
    db
      .prepare(
        `INSERT INTO invoices (workspace_id, id, number, job_id, client_id, issue_date, due_date,
           line_items, subtotal_cents, tax_cents, total_cents, status, paid_at, created_at)
         SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'draft', NULL, ${NOW_SQL}
         WHERE NOT EXISTS (SELECT 1 FROM invoices WHERE workspace_id = ?1 AND job_id = ?4)`,
      )
      .bind(
        workspaceId,
        invoiceId,
        number,
        job.id,
        job.client_id,
        issueDate,
        addDays(issueDate, company.payment_terms_days),
        job.line_items,
        subtotalCents,
        taxCents,
        subtotalCents + taxCents,
      ),
    buildActivityStatement(db, workspaceId, {
      type: 'invoice_created',
      entityType: 'invoice',
      entityId: invoiceId,
      message: `Invoice ${number} drafted for ${job.client_name}`,
    }),
  ]);

  if (!insertResult?.meta.changes) {
    throw new ApiError('CONFLICT', `Job #${job.number} already has an invoice.`);
  }

  return getInvoiceDetails(db, workspaceId, invoiceId);
};

export const sendInvoice = async (
  db: D1Database,
  workspaceId: string,
  invoiceId: string,
): Promise<InvoiceDetailsInterface> => {
  const { row } = await getInvoiceRow(db, workspaceId, invoiceId);

  if (row.stored_status !== 'draft') {
    throw new ApiError('CONFLICT', `Invoice ${row.number} has already been sent.`);
  }

  await db.batch([
    db
      .prepare(
        "UPDATE invoices SET status = 'sent' WHERE workspace_id = ?1 AND id = ?2 AND status = 'draft'",
      )
      .bind(workspaceId, invoiceId),
    buildActivityStatement(db, workspaceId, {
      type: 'invoice_sent',
      entityType: 'invoice',
      entityId: invoiceId,
      message: `Invoice ${row.number} sent to ${row.client_name}`,
    }),
  ]);

  return getInvoiceDetails(db, workspaceId, invoiceId);
};

export const payInvoice = async (
  db: D1Database,
  workspaceId: string,
  invoiceId: string,
  input: InvoicePaymentInputType,
): Promise<InvoiceDetailsInterface> => {
  const { row } = await getInvoiceRow(db, workspaceId, invoiceId);

  if (row.stored_status === 'draft') {
    throw new ApiError('CONFLICT', `Send invoice ${row.number} before recording a payment.`);
  }

  if (row.stored_status === 'paid') {
    throw new ApiError('CONFLICT', `Invoice ${row.number} is already paid.`);
  }

  const today = getTodayUtc();

  if (!isValidDate(input.paidDate)) {
    throw paymentDateError('Choose a payment date');
  }

  if (input.paidDate > today) {
    throw paymentDateError('The payment date cannot be in the future');
  }

  if (input.paidDate < row.issue_date) {
    throw paymentDateError('The payment date cannot be before the issue date');
  }

  // A payment recorded for today keeps the current time; an earlier date is stored at noon UTC.
  const paidAtSql = input.paidDate === today ? NOW_SQL : "?3 || 'T12:00:00Z'";

  await db.batch([
    db
      .prepare(
        `UPDATE invoices SET status = 'paid', paid_at = ${paidAtSql}
         WHERE workspace_id = ?1 AND id = ?2 AND status = 'sent'`,
      )
      .bind(workspaceId, invoiceId, ...(input.paidDate === today ? [] : [input.paidDate])),
    buildActivityStatement(db, workspaceId, {
      type: 'invoice_paid',
      entityType: 'invoice',
      entityId: invoiceId,
      message: `Invoice ${row.number} paid by ${row.client_name} (${formatMoney(row.total_cents)})`,
    }),
  ]);

  return getInvoiceDetails(db, workspaceId, invoiceId);
};
