import { API_ROUTES } from '@shared/constants';
import { scheduleQuerySchema } from '@shared/schemas';

import { jsonResponse, parseQueryParams } from '../../helpers';
import type { RouteType } from '../../router';
import { getSchedule } from '../../services';

export const SCHEDULE_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.schedule,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) =>
      jsonResponse(
        await getSchedule(env.DB, workspace.id, parseQueryParams(url, scheduleQuerySchema)),
      ),
  },
];
