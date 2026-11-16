import { jsonResponse } from '../../helpers';
import type { RouteType } from '../../router';

export const HEALTH_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: '/api/health',
    scope: 'public',
    handler: () => jsonResponse({ status: 'ok' }),
  },
];
