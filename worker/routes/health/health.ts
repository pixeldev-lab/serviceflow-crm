import { API_ROUTES } from '@shared/constants';

import { jsonResponse } from '../../helpers';
import type { RouteType } from '../../router';

export const HEALTH_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.health,
    scope: 'public',
    handler: () => jsonResponse({ status: 'ok' }),
  },
];
