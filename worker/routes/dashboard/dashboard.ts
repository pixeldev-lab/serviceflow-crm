import { API_ROUTES } from '@shared/constants';

import { jsonResponse } from '../../helpers';
import type { RouteType } from '../../router';
import { getDashboard } from '../../services';

export const DASHBOARD_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.dashboard,
    scope: 'workspace',
    handler: async ({ env, workspace }) => jsonResponse(await getDashboard(env.DB, workspace.id)),
  },
];
