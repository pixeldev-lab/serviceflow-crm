import type { ClientInputType, ClientsListQueryType, PropertyInputType } from '@shared/schemas';
import type {
  ClientDetailsInterface,
  ClientListItemInterface,
  PaginatedResponseInterface,
} from '@shared/types';

import {
  ApiError,
  createId,
  EXPORT_MAX_ROWS,
  getTodayUtc,
  invoiceStatusSql,
  toCsv,
} from '../../helpers';
import { buildActivityStatement } from '../activity';
import {
  CLIENT_COLUMNS_SQL,
  CLIENT_CSV_COLUMNS,
  CLIENT_LIST_FROM_SQL,
  CLIENT_LIST_SELECT_SQL,
} from './constants';
import {
  buildClientsOrderBy,
  buildClientsWhere,
  getClientStats,
  toClient,
  toClientInvoice,
  toClientJob,
  toClientListItem,
  toClientProperty,
} from './helpers';
import type {
  ClientInvoiceRowInterface,
  ClientJobRowInterface,
  ClientListRowInterface,
  ClientRowInterface,
  PropertyRowInterface,
} from './types';

export const listClients = async (
  db: D1Database,
  workspaceId: string,
  query: ClientsListQueryType,
): Promise<PaginatedResponseInterface<ClientListItemInterface>> => {
  const where = buildClientsWhere(query);
  const limitIndex = where.params.length + 2;
  const [countResult, pageResult] = await db.batch<unknown>([
    db
      .prepare(`SELECT COUNT(*) AS total ${CLIENT_LIST_FROM_SQL} ${where.sql}`)
      .bind(workspaceId, ...where.params),
    db
      .prepare(
        `${CLIENT_LIST_SELECT_SQL} ${CLIENT_LIST_FROM_SQL} ${where.sql} ${buildClientsOrderBy(query)}
         LIMIT ?${limitIndex} OFFSET ?${limitIndex + 1}`,
      )
      .bind(workspaceId, ...where.params, query.pageSize, (query.page - 1) * query.pageSize),
  ]);
  const total = (countResult?.results[0] as { total: number } | undefined)?.total ?? 0;
  const rows = (pageResult?.results ?? []) as ClientListRowInterface[];

  return { items: rows.map(toClientListItem), total, page: query.page, pageSize: query.pageSize };
};

/** Every row that matches the list filters and sort (no paging), as CSV; capped at EXPORT_MAX_ROWS. */
export const exportClientsCsv = async (
  db: D1Database,
  workspaceId: string,
  query: ClientsListQueryType,
): Promise<string> => {
  const where = buildClientsWhere(query);
  const { results } = await db
    .prepare(
      `${CLIENT_LIST_SELECT_SQL} ${CLIENT_LIST_FROM_SQL} ${where.sql} ${buildClientsOrderBy(query)}
       LIMIT ?${where.params.length + 2}`,
    )
    .bind(workspaceId, ...where.params, EXPORT_MAX_ROWS)
    .all<ClientListRowInterface>();

  return toCsv(CLIENT_CSV_COLUMNS, results.map(toClientListItem));
};

export const listClientTags = async (db: D1Database, workspaceId: string): Promise<string[]> => {
  const { results } = await db
    .prepare(
      `SELECT DISTINCT tag.value AS tag FROM clients, json_each(clients.tags) AS tag
       WHERE clients.workspace_id = ?1 ORDER BY tag.value COLLATE NOCASE`,
    )
    .bind(workspaceId)
    .all<{ tag: string }>();

  return results.map((row) => row.tag);
};

export const getClientDetails = async (
  db: D1Database,
  workspaceId: string,
  clientId: string,
): Promise<ClientDetailsInterface> => {
  const [clientResult, propertiesResult, jobsResult, invoicesResult] = await db.batch<unknown>([
    db
      .prepare(`SELECT ${CLIENT_COLUMNS_SQL} FROM clients WHERE workspace_id = ?1 AND id = ?2`)
      .bind(workspaceId, clientId),
    db
      .prepare(
        `SELECT p.id, p.client_id, p.label, p.street, p.city, p.state, p.zip, p.area_sqft, p.photo,
           COALESCE(j.jobs_count, 0) AS jobs_count
         FROM properties AS p
         LEFT JOIN (
           SELECT property_id, COUNT(*) AS jobs_count FROM jobs
           WHERE workspace_id = ?1 AND client_id = ?2 GROUP BY property_id
         ) AS j ON j.property_id = p.id
         WHERE p.workspace_id = ?1 AND p.client_id = ?2
         ORDER BY p.rowid`,
      )
      .bind(workspaceId, clientId),
    db
      .prepare(
        `SELECT id, number, title, property_id, scheduled_date, status, total_cents FROM jobs
         WHERE workspace_id = ?1 AND client_id = ?2
         ORDER BY scheduled_date DESC, start_time DESC`,
      )
      .bind(workspaceId, clientId),
    db
      .prepare(
        `SELECT i.id, i.number, i.job_id, i.issue_date, i.due_date, i.total_cents, i.paid_at,
           ${invoiceStatusSql('i')} AS status
         FROM invoices AS i
         WHERE i.workspace_id = ?1 AND i.client_id = ?2
         ORDER BY i.issue_date DESC, i.number DESC`,
      )
      .bind(workspaceId, clientId),
  ]);
  const clientRow = clientResult?.results[0] as ClientRowInterface | undefined;

  if (!clientRow) {
    throw new ApiError('NOT_FOUND', 'Client not found.');
  }

  const jobs = ((jobsResult?.results ?? []) as ClientJobRowInterface[]).map(toClientJob);
  const invoices = ((invoicesResult?.results ?? []) as ClientInvoiceRowInterface[]).map(
    toClientInvoice,
  );

  return {
    client: toClient(clientRow),
    properties: ((propertiesResult?.results ?? []) as PropertyRowInterface[]).map(toClientProperty),
    stats: getClientStats(jobs, invoices, getTodayUtc()),
    jobs,
    invoices,
  };
};

const buildInsertPropertyStatement = (
  db: D1Database,
  workspaceId: string,
  clientId: string,
  property: PropertyInputType,
) =>
  db
    .prepare(
      `INSERT INTO properties
         (workspace_id, id, client_id, label, street, city, state, zip, area_sqft, photo)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, NULL)`,
    )
    .bind(
      workspaceId,
      createId('prop'),
      clientId,
      property.label,
      property.street,
      property.city,
      property.state,
      property.zip,
      property.areaSqft,
    );

/** Residential clients are their own contact person, whatever the form had in its hidden field. */
const getContactName = (input: ClientInputType): string =>
  input.type === 'residential' ? input.name : input.contactName;

export const createClient = async (
  db: D1Database,
  workspaceId: string,
  input: ClientInputType,
): Promise<ClientDetailsInterface> => {
  const clientId = createId('cli');

  await db.batch([
    db
      .prepare(
        `INSERT INTO clients
           (workspace_id, id, name, type, contact_name, email, phone, tags, notes, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`,
      )
      .bind(
        workspaceId,
        clientId,
        input.name,
        input.type,
        getContactName(input),
        input.email,
        input.phone,
        JSON.stringify(input.tags),
        input.notes,
      ),
    ...input.properties.map((property) =>
      buildInsertPropertyStatement(db, workspaceId, clientId, property),
    ),
    buildActivityStatement(db, workspaceId, {
      type: 'client_created',
      entityType: 'client',
      entityId: clientId,
      message: `New client ${input.name} added`,
    }),
  ]);

  return getClientDetails(db, workspaceId, clientId);
};

export const updateClient = async (
  db: D1Database,
  workspaceId: string,
  clientId: string,
  input: ClientInputType,
): Promise<ClientDetailsInterface> => {
  const current = await getClientDetails(db, workspaceId, clientId);
  const currentProperties = new Map(current.properties.map((property) => [property.id, property]));
  const keptIds = new Set(input.properties.flatMap((property) => property.id ?? []));

  input.properties.forEach((property, index) => {
    if (property.id && !currentProperties.has(property.id)) {
      throw new ApiError('VALIDATION_ERROR', 'Some fields are invalid.', [
        { path: `properties.${index}`, message: 'This property does not belong to the client.' },
      ]);
    }
  });

  const removedProperties = current.properties.filter((property) => !keptIds.has(property.id));
  const blockedProperty = removedProperties.find((property) => property.jobsCount > 0);

  if (blockedProperty) {
    throw new ApiError('VALIDATION_ERROR', 'Some fields are invalid.', [
      {
        path: 'properties',
        message: `${blockedProperty.label} has jobs and cannot be removed.`,
      },
    ]);
  }

  await db.batch([
    db
      .prepare(
        `UPDATE clients SET name = ?3, type = ?4, contact_name = ?5, email = ?6, phone = ?7,
           tags = ?8, notes = ?9
         WHERE workspace_id = ?1 AND id = ?2`,
      )
      .bind(
        workspaceId,
        clientId,
        input.name,
        input.type,
        getContactName(input),
        input.email,
        input.phone,
        JSON.stringify(input.tags),
        input.notes,
      ),
    ...input.properties.map((property) =>
      property.id
        ? db
            .prepare(
              `UPDATE properties SET label = ?4, street = ?5, city = ?6, state = ?7, zip = ?8,
                 area_sqft = ?9
               WHERE workspace_id = ?1 AND client_id = ?2 AND id = ?3`,
            )
            .bind(
              workspaceId,
              clientId,
              property.id,
              property.label,
              property.street,
              property.city,
              property.state,
              property.zip,
              property.areaSqft,
            )
        : buildInsertPropertyStatement(db, workspaceId, clientId, property),
    ),
    ...removedProperties.map((property) =>
      db
        .prepare('DELETE FROM properties WHERE workspace_id = ?1 AND client_id = ?2 AND id = ?3')
        .bind(workspaceId, clientId, property.id),
    ),
  ]);

  return getClientDetails(db, workspaceId, clientId);
};
