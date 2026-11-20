import type { ClientsListQueryType } from '@shared/schemas';
import type { ClientListItemInterface } from '@shared/types';

import { type CsvColumnInterface, toCsvAmount, toEnumLabel } from '../../helpers';

/** Sort expressions; `c.id` breaks ties so pages never overlap. */
export const CLIENT_SORT_SQL: Record<ClientsListQueryType['sortBy'], string> = {
  name: 'c.name COLLATE NOCASE',
  createdAt: 'c.created_at',
  lifetimeValue: 'lifetime_value_cents',
};

/**
 * Properties keep insertion order through rowid, so the first one is the main address.
 * Aggregates are computed once per workspace with GROUP BY and joined, instead of
 * subqueries per client: a list request reads each table once (~400 rows).
 * The first `?` is the workspace id.
 */
export const CLIENT_LIST_FROM_SQL = `
  FROM clients AS c
  LEFT JOIN (
    SELECT client_id, COUNT(*) AS properties_count, MIN(rowid) AS first_property_rowid
    FROM properties WHERE workspace_id = ?1 GROUP BY client_id
  ) AS p ON p.client_id = c.id
  LEFT JOIN properties AS fp ON fp.rowid = p.first_property_rowid
  LEFT JOIN (
    SELECT client_id, COUNT(*) AS jobs_count,
      MAX(CASE WHEN status != 'cancelled' AND scheduled_date <= date('now')
        THEN scheduled_date END) AS last_job_date
    FROM jobs WHERE workspace_id = ?1 GROUP BY client_id
  ) AS j ON j.client_id = c.id
  LEFT JOIN (
    SELECT client_id, SUM(CASE WHEN status = 'paid' THEN total_cents ELSE 0 END) AS lifetime_value_cents
    FROM invoices WHERE workspace_id = ?1 GROUP BY client_id
  ) AS i ON i.client_id = c.id`;

export const CLIENT_LIST_SELECT_SQL = `
  SELECT c.id, c.name, c.type, c.contact_name, c.email, c.phone, c.tags, c.notes, c.created_at,
    COALESCE(p.properties_count, 0) AS properties_count,
    fp.city AS primary_city,
    COALESCE(j.jobs_count, 0) AS jobs_count,
    COALESCE(i.lifetime_value_cents, 0) AS lifetime_value_cents,
    j.last_job_date`;

export const CLIENT_COLUMNS_SQL =
  'id, name, type, contact_name, email, phone, tags, notes, created_at';

/** Columns of `GET /api/clients/export`. */
export const CLIENT_CSV_COLUMNS: CsvColumnInterface<ClientListItemInterface>[] = [
  { header: 'Name', value: (client) => client.name },
  { header: 'Type', value: (client) => toEnumLabel(client.type) },
  { header: 'Contact', value: (client) => client.contactName },
  { header: 'Email', value: (client) => client.email },
  { header: 'Phone', value: (client) => client.phone },
  { header: 'City', value: (client) => client.primaryCity },
  { header: 'Properties', value: (client) => client.propertiesCount },
  { header: 'Jobs', value: (client) => client.jobsCount },
  { header: 'Tags', value: (client) => client.tags.join('; ') },
  { header: 'Lifetime value (USD)', value: (client) => toCsvAmount(client.lifetimeValueCents) },
  { header: 'Last job', value: (client) => client.lastJobDate },
  { header: 'Client since', value: (client) => client.createdAt.slice(0, 10) },
];
