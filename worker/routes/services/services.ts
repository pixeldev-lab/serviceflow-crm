import { API_ROUTES } from '@shared/constants';
import { serviceInputSchema, servicesListQuerySchema } from '@shared/schemas';

import { ApiError, jsonResponse, parseJsonBody, parseQueryParams } from '../../helpers';
import type { RouteType } from '../../router';
import { createService, listServices, updateService } from '../../services';

const getServiceId = (params: Record<string, string | undefined>): string => {
  if (!params.id) {
    throw new ApiError('NOT_FOUND', 'Service not found.');
  }

  return params.id;
};

export const SERVICES_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.services,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) => {
      const { includeInactive } = parseQueryParams(url, servicesListQuerySchema);

      return jsonResponse(await listServices(env.DB, workspace.id, includeInactive));
    },
  },
  {
    method: 'POST',
    path: API_ROUTES.services,
    scope: 'workspace',
    handler: async ({ env, request, workspace }) => {
      const input = await parseJsonBody(request, serviceInputSchema);

      return jsonResponse(await createService(env.DB, workspace.id, input), { status: 201 });
    },
  },
  {
    method: 'PUT',
    path: API_ROUTES.service,
    scope: 'workspace',
    handler: async ({ env, params, request, workspace }) => {
      const serviceId = getServiceId(params);
      const input = await parseJsonBody(request, serviceInputSchema);

      return jsonResponse(await updateService(env.DB, workspace.id, serviceId, input));
    },
  },
];
