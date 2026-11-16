import { API_ROUTES } from '@shared/constants';
import type { ServicesListQueryType } from '@shared/schemas';
import type { ServiceInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchServices = (params: ServicesListQueryType, signal?: AbortSignal) =>
  apiRequest<ServiceInterface[]>(API_ROUTES.services, {
    query: { includeInactive: params.includeInactive || undefined },
    signal,
  });
