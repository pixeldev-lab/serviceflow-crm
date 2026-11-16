import { API_ROUTES } from '@shared/constants';
import { servicesListQuerySchema } from '@shared/schemas';

import { jsonResponse, parseQueryParams } from '../../helpers';
import type { RouteType } from '../../router';
import { toService } from './helpers';
import type { ServiceRowInterface } from './types';

export const SERVICES_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.services,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) => {
      const { includeInactive } = parseQueryParams(url, servicesListQuerySchema);
      const { results } = await env.DB.prepare(
        `SELECT id, name, category, description, unit, unit_price_cents, duration_minutes,
           image, is_active
         FROM services
         WHERE workspace_id = ?1 AND (?2 = 1 OR is_active = 1)
         ORDER BY category, name`,
      )
        .bind(workspace.id, includeInactive ? 1 : 0)
        .all<ServiceRowInterface>();

      return jsonResponse(results.map(toService));
    },
  },
];
