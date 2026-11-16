import type { ClientsListQueryType } from '@shared/schemas';
import type {
  ClientInterface,
  ClientInvoiceSummaryInterface,
  ClientJobSummaryInterface,
  ClientListItemInterface,
  ClientPropertyInterface,
  ClientStatsInterface,
} from '@shared/types';

import { parseJsonArray, toLikePattern } from '../../helpers';
import { CLIENT_SORT_SQL } from './constants';
import type {
  ClientInvoiceRowInterface,
  ClientJobRowInterface,
  ClientListRowInterface,
  ClientRowInterface,
  PropertyRowInterface,
  SqlQueryInterface,
} from './types';

export const toClient = (row: ClientRowInterface): ClientInterface => ({
  id: row.id,
  name: row.name,
  type: row.type,
  contactName: row.contact_name,
  email: row.email,
  phone: row.phone,
  tags: parseJsonArray<string>(row.tags),
  notes: row.notes,
  createdAt: row.created_at,
});

export const toClientListItem = (row: ClientListRowInterface): ClientListItemInterface => ({
  ...toClient(row),
  propertiesCount: row.properties_count,
  primaryCity: row.primary_city,
  jobsCount: row.jobs_count,
  lifetimeValueCents: row.lifetime_value_cents,
  lastJobDate: row.last_job_date,
});

export const toClientProperty = (row: PropertyRowInterface): ClientPropertyInterface => ({
  id: row.id,
  clientId: row.client_id,
  label: row.label,
  street: row.street,
  city: row.city,
  state: row.state,
  zip: row.zip,
  areaSqft: row.area_sqft,
  photo: row.photo,
  jobsCount: row.jobs_count,
});

export const toClientJob = (row: ClientJobRowInterface): ClientJobSummaryInterface => ({
  id: row.id,
  number: row.number,
  title: row.title,
  propertyId: row.property_id,
  scheduledDate: row.scheduled_date,
  status: row.status,
  totalCents: row.total_cents,
});

export const toClientInvoice = (row: ClientInvoiceRowInterface): ClientInvoiceSummaryInterface => ({
  id: row.id,
  number: row.number,
  jobId: row.job_id,
  issueDate: row.issue_date,
  dueDate: row.due_date,
  totalCents: row.total_cents,
  status: row.status,
  paidAt: row.paid_at,
});

/** WHERE clause for the list; parameters follow the workspace id (?1). */
export const buildClientsWhere = (query: ClientsListQueryType): SqlQueryInterface => {
  const conditions = ['c.workspace_id = ?1'];
  const params: (string | number)[] = [];
  const addParam = (value: string | number) => {
    params.push(value);

    return `?${params.length + 1}`;
  };

  if (query.search) {
    const pattern = addParam(toLikePattern(query.search));
    conditions.push(
      `(c.name LIKE ${pattern} ESCAPE '\\' OR c.contact_name LIKE ${pattern} ESCAPE '\\'
        OR c.email LIKE ${pattern} ESCAPE '\\' OR c.phone LIKE ${pattern} ESCAPE '\\'
        OR fp.city LIKE ${pattern} ESCAPE '\\')`,
    );
  }

  if (query.type) {
    conditions.push(`c.type = ${addParam(query.type)}`);
  }

  if (query.tag) {
    conditions.push(
      `EXISTS (SELECT 1 FROM json_each(c.tags) WHERE json_each.value = ${addParam(query.tag)})`,
    );
  }

  return { sql: `WHERE ${conditions.join(' AND ')}`, params };
};

export const buildClientsOrderBy = (query: ClientsListQueryType): string => {
  const direction = query.sortOrder === 'desc' ? 'DESC' : 'ASC';

  return `ORDER BY ${CLIENT_SORT_SQL[query.sortBy]} ${direction}, c.id ${direction}`;
};

export const getClientStats = (
  jobs: ClientJobSummaryInterface[],
  invoices: ClientInvoiceSummaryInterface[],
  today: string,
): ClientStatsInterface => {
  const activeJobs = jobs.filter((job) => job.status !== 'cancelled');
  const pastDates = activeJobs.map((job) => job.scheduledDate).filter((date) => date <= today);
  const futureDates = activeJobs.map((job) => job.scheduledDate).filter((date) => date > today);
  const sumBy = (statuses: string[]) =>
    invoices
      .filter((invoice) => statuses.includes(invoice.status))
      .reduce((sum, invoice) => sum + invoice.totalCents, 0);

  return {
    lifetimeValueCents: sumBy(['paid']),
    outstandingCents: sumBy(['sent', 'overdue']),
    overdueCents: sumBy(['overdue']),
    jobsCount: jobs.length,
    completedJobsCount: jobs.filter((job) => job.status === 'completed').length,
    lastJobDate: pastDates.sort().at(-1) ?? null,
    nextJobDate: futureDates.sort().at(0) ?? null,
  };
};
