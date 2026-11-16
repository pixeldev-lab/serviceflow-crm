import { API_ROUTES } from '@shared/constants';
import type { ClientInputType, ClientsListQueryType } from '@shared/schemas';
import type {
  ClientDetailsInterface,
  ClientListItemInterface,
  PaginatedResponseInterface,
} from '@shared/types';

import { apiRequest } from '../client';

export const fetchClients = (params: ClientsListQueryType, signal?: AbortSignal) =>
  apiRequest<PaginatedResponseInterface<ClientListItemInterface>>(API_ROUTES.clients, {
    query: params,
    signal,
  });

export const fetchClientTags = (signal?: AbortSignal) =>
  apiRequest<string[]>(API_ROUTES.clientTags, { signal });

export const fetchClient = (clientId: string, signal?: AbortSignal) =>
  apiRequest<ClientDetailsInterface>(API_ROUTES.client, { pathParams: { id: clientId }, signal });

export const createClient = (input: ClientInputType) =>
  apiRequest<ClientDetailsInterface>(API_ROUTES.clients, { method: 'POST', body: input });

export const updateClient = (clientId: string, input: ClientInputType) =>
  apiRequest<ClientDetailsInterface>(API_ROUTES.client, {
    method: 'PUT',
    pathParams: { id: clientId },
    body: input,
  });
