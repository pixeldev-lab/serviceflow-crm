import { useQuery } from '@tanstack/react-query';

import { fetchClient } from './clients-api';
import { clientsQueryKeys } from './query-keys';

export const useClientQuery = (clientId: string | undefined) =>
  useQuery({
    queryKey: clientsQueryKeys.detail(clientId ?? ''),
    queryFn: ({ signal }) => fetchClient(clientId ?? '', signal),
    enabled: Boolean(clientId),
  });
