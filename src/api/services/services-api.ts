import { API_ROUTES } from '@shared/constants';
import type { ServiceInputType, ServicesListQueryType } from '@shared/schemas';
import type { ServiceInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchServices = (params: ServicesListQueryType, signal?: AbortSignal) =>
  apiRequest<ServiceInterface[]>(API_ROUTES.services, {
    query: { includeInactive: params.includeInactive || undefined },
    signal,
  });

export const createService = (input: ServiceInputType) =>
  apiRequest<ServiceInterface>(API_ROUTES.services, { method: 'POST', body: input });

export const updateService = (serviceId: string, input: ServiceInputType) =>
  apiRequest<ServiceInterface>(API_ROUTES.service, {
    method: 'PUT',
    pathParams: { id: serviceId },
    body: input,
  });
