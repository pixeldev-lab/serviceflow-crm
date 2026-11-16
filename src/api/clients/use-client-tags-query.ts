import { useQuery } from '@tanstack/react-query';

import { fetchClientTags } from './clients-api';
import { clientsQueryKeys } from './query-keys';

export const useClientTagsQuery = () =>
  useQuery({
    queryKey: clientsQueryKeys.tags(),
    queryFn: ({ signal }) => fetchClientTags(signal),
  });
