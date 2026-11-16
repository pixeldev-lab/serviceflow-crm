import type { ServicesListQueryType } from '@shared/schemas';
import { useQuery } from '@tanstack/react-query';

import { servicesQueryKeys } from './query-keys';
import { fetchServices } from './services-api';

export const useServicesQuery = (params: ServicesListQueryType) =>
  useQuery({
    queryKey: servicesQueryKeys.list(params),
    queryFn: ({ signal }) => fetchServices(params, signal),
  });
