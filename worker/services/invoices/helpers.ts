import type { InvoicesListQueryType } from '@shared/schemas';
import type {
  InvoiceDetailsInterface,
  InvoiceListItemInterface,
  LineItemInterface,
} from '@shared/types';

import { parseJsonArray, toLikePattern, toPlaceholders } from '../../helpers';
import type { CompanyRowInterface } from '../company';
import { INVOICE_SORT_SQL, INVOICE_STATUS_SQL, INVOICE_TIEBREAK_SQL } from './constants';
import type {
  InvoiceDetailsRowInterface,
  InvoiceFieldsType,
  InvoiceListRowInterface,
  InvoiceRowInterface,
  InvoicesWhereInterface,
} from './types';

const MONEY_FORMAT = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const formatMoney = (cents: number): string => MONEY_FORMAT.format(cents / 100);

const toInvoiceFields = (row: Omit<InvoiceRowInterface, 'line_items'>): InvoiceFieldsType => ({
  id: row.id,
  number: row.number,
  jobId: row.job_id,
  clientId: row.client_id,
  issueDate: row.issue_date,
  dueDate: row.due_date,
  subtotalCents: row.subtotal_cents,
  taxCents: row.tax_cents,
  totalCents: row.total_cents,
  status: row.status,
  sentAt: row.sent_at,
  paidAt: row.paid_at,
  createdAt: row.created_at,
});

export const toInvoiceListItem = (row: InvoiceListRowInterface): InvoiceListItemInterface => ({
  ...toInvoiceFields(row),
  clientName: row.client_name,
  clientType: row.client_type,
  jobNumber: row.job_number,
  jobTitle: row.job_title,
});

export const toInvoiceDetails = (
  row: InvoiceDetailsRowInterface,
  company: CompanyRowInterface,
): InvoiceDetailsInterface => ({
  invoice: {
    ...toInvoiceFields(row),
    lineItems: parseJsonArray<LineItemInterface>(row.line_items),
    note: row.note,
  },
  client: {
    id: row.client_id,
    name: row.client_name,
    type: row.client_type,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
  },
  job: {
    id: row.job_id,
    number: row.job_number,
    title: row.job_title,
    scheduledDate: row.scheduled_date,
  },
  serviceAddress: {
    label: row.property_label,
    street: row.street,
    city: row.city,
    state: row.state,
    zip: row.zip,
  },
  company: {
    name: company.name,
    email: company.email,
    phone: company.phone,
    website: company.website,
    address: company.address,
    taxRateBps: company.tax_rate_bps,
  },
});

/** WHERE clause for the list; parameters follow the workspace id (?1). */
export const buildInvoicesWhere = (query: InvoicesListQueryType): InvoicesWhereInterface => {
  const conditions = ['i.workspace_id = ?1'];
  const params: (string | number)[] = [];

  if (query.search) {
    params.push(toLikePattern(query.search.replace(/^#/, '')));
    const pattern = `?${params.length + 1}`;
    conditions.push(
      `(i.number LIKE ${pattern} ESCAPE '\\' OR c.name LIKE ${pattern} ESCAPE '\\'
        OR CAST(j.number AS TEXT) LIKE ${pattern} ESCAPE '\\')`,
    );
  }

  if (query.status.length > 0) {
    const start = params.length + 2;
    params.push(...query.status);
    conditions.push(`${INVOICE_STATUS_SQL} IN (${toPlaceholders(query.status.length, start)})`);
  }

  return { sql: `WHERE ${conditions.join(' AND ')}`, params };
};

export const buildInvoicesOrderBy = (query: InvoicesListQueryType): string => {
  const direction = query.sortOrder === 'desc' ? 'DESC' : 'ASC';

  return `ORDER BY ${INVOICE_SORT_SQL[query.sortBy].replaceAll('{dir}', direction)},
    ${INVOICE_TIEBREAK_SQL} ${direction}`;
};
