import { SEARCH_GROUP_LIMIT, SEARCH_MIN_LENGTH } from '@shared/constants';
import {
  clientsListQuerySchema,
  invoicesListQuerySchema,
  jobsListQuerySchema,
  type SearchQueryType,
} from '@shared/schemas';
import type { SearchResultsInterface } from '@shared/types';

import { listClients } from '../clients';
import { listInvoices } from '../invoices';
import { listJobs } from '../jobs';
import { EMPTY_SEARCH_RESULTS } from './constants';
import { toSearchGroup } from './helpers';

/**
 * Global search runs each list's own query with only the search set (default sort, first
 * SEARCH_GROUP_LIMIT rows), so matching and totals equal what "See all" opens in the list.
 */
export const searchWorkspace = async (
  db: D1Database,
  workspaceId: string,
  query: SearchQueryType,
): Promise<SearchResultsInterface> => {
  if (query.search.length < SEARCH_MIN_LENGTH) {
    return EMPTY_SEARCH_RESULTS;
  }

  const params = { search: query.search };
  const [clients, jobs, invoices] = await Promise.all([
    listClients(db, workspaceId, {
      ...clientsListQuerySchema.parse(params),
      pageSize: SEARCH_GROUP_LIMIT,
    }),
    listJobs(db, workspaceId, {
      ...jobsListQuerySchema.parse(params),
      pageSize: SEARCH_GROUP_LIMIT,
    }),
    listInvoices(db, workspaceId, {
      ...invoicesListQuerySchema.parse(params),
      pageSize: SEARCH_GROUP_LIMIT,
    }),
  ]);

  return {
    clients: toSearchGroup(clients),
    jobs: toSearchGroup(jobs),
    invoices: toSearchGroup(invoices),
  };
};
