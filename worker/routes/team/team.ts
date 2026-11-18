import { API_ROUTES } from '@shared/constants';

import { jsonResponse } from '../../helpers';
import type { RouteType } from '../../router';
import { getTeam, getTeamWorkload } from '../../services';

export const TEAM_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.team,
    scope: 'workspace',
    handler: async ({ env, workspace }) => jsonResponse(await getTeam(env.DB, workspace.id)),
  },
  {
    method: 'GET',
    path: API_ROUTES.teamWorkload,
    scope: 'workspace',
    handler: async ({ env, workspace }) =>
      jsonResponse(await getTeamWorkload(env.DB, workspace.id)),
  },
];
