import { API_ROUTES } from '@shared/constants';
import type { SearchQueryType } from '@shared/schemas';
import type { SearchResultsInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchSearchResults = (params: SearchQueryType, signal?: AbortSignal) =>
  apiRequest<SearchResultsInterface>(API_ROUTES.search, { query: params, signal });
