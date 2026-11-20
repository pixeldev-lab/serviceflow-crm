import type { SearchResultsInterface } from '@shared/types';

export const EMPTY_SEARCH_RESULTS: SearchResultsInterface = {
  clients: { items: [], total: 0 },
  jobs: { items: [], total: 0 },
  invoices: { items: [], total: 0 },
};
