import { SEARCH_MIN_LENGTH } from '@shared/constants';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { searchQueryKeys } from './query-keys';
import { fetchSearchResults } from './search-api';

/**
 * Global search results for the command palette. Runs from SEARCH_MIN_LENGTH characters; the
 * previous results stay while the next text loads. Always refetched on mount (`staleTime: 0`),
 * so a reopened palette never shows names from before an edit.
 */
export const useSearchQuery = (search: string) => {
  const text = search.trim();

  return useQuery({
    queryKey: searchQueryKeys.results(text),
    queryFn: ({ signal }) => fetchSearchResults({ search: text }, signal),
    enabled: text.length >= SEARCH_MIN_LENGTH,
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
};
