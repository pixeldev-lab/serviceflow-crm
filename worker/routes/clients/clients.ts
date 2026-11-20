import { API_ROUTES } from '@shared/constants';
import { clientInputSchema, clientsListQuerySchema } from '@shared/schemas';

import {
  ApiError,
  buildCsvFileName,
  csvResponse,
  jsonResponse,
  parseJsonBody,
  parseQueryParams,
} from '../../helpers';
import type { RouteType } from '../../router';
import {
  createClient,
  exportClientsCsv,
  getClientDetails,
  listClients,
  listClientTags,
  updateClient,
} from '../../services';

const getClientId = (params: Record<string, string | undefined>): string => {
  if (!params.id) {
    throw new ApiError('NOT_FOUND', 'Client not found.');
  }

  return params.id;
};

/** `/api/clients/tags` and `/api/clients/export` are listed before `/api/clients/:id`, the first match wins. */
export const CLIENTS_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.clients,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) =>
      jsonResponse(
        await listClients(env.DB, workspace.id, parseQueryParams(url, clientsListQuerySchema)),
      ),
  },
  {
    method: 'GET',
    path: API_ROUTES.clientsExport,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) =>
      csvResponse(
        buildCsvFileName('clients'),
        await exportClientsCsv(env.DB, workspace.id, parseQueryParams(url, clientsListQuerySchema)),
      ),
  },
  {
    method: 'POST',
    path: API_ROUTES.clients,
    scope: 'workspace',
    handler: async ({ env, request, workspace }) => {
      const input = await parseJsonBody(request, clientInputSchema);

      return jsonResponse(await createClient(env.DB, workspace.id, input), { status: 201 });
    },
  },
  {
    method: 'GET',
    path: API_ROUTES.clientTags,
    scope: 'workspace',
    handler: async ({ env, workspace }) => jsonResponse(await listClientTags(env.DB, workspace.id)),
  },
  {
    method: 'GET',
    path: API_ROUTES.client,
    scope: 'workspace',
    handler: async ({ env, params, workspace }) =>
      jsonResponse(await getClientDetails(env.DB, workspace.id, getClientId(params))),
  },
  {
    method: 'PUT',
    path: API_ROUTES.client,
    scope: 'workspace',
    handler: async ({ env, params, request, workspace }) => {
      const clientId = getClientId(params);
      const input = await parseJsonBody(request, clientInputSchema);

      return jsonResponse(await updateClient(env.DB, workspace.id, clientId, input));
    },
  },
];
