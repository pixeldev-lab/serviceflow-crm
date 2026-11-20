import { API_ROUTES } from '@shared/constants';
import { searchQuerySchema } from '@shared/schemas';

import { jsonResponse, parseQueryParams } from '../../helpers';
import type { RouteType } from '../../router';
import { searchWorkspace } from '../../services';

export const SEARCH_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.search,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) =>
      jsonResponse(
        await searchWorkspace(env.DB, workspace.id, parseQueryParams(url, searchQuerySchema)),
      ),
  },
];
