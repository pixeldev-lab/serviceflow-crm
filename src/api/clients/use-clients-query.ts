import type { ClientsListQueryType } from '@shared/schemas';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchClients } from './clients-api';
import { clientsQueryKeys } from './query-keys';

/** Paginated list (desktop); keeps the previous page on screen while the next one loads. */
export const useClientsQuery = (params: ClientsListQueryType, isEnabled = true) =>
  useQuery({
    queryKey: clientsQueryKeys.list(params),
    queryFn: ({ signal }) => fetchClients(params, signal),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });
