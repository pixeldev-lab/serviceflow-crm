import { API_ROUTES } from '@shared/constants';

import { jsonResponse } from '../../helpers';
import type { RouteType } from '../../router';
import { resetWorkspace } from '../../services';

export const WORKSPACE_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.workspace,
    scope: 'workspace',
    handler: ({ workspace }) => jsonResponse(workspace),
  },
  {
    method: 'POST',
    path: API_ROUTES.workspaceReset,
    scope: 'workspace',
    handler: async ({ env, workspace }) => {
      await resetWorkspace(env.DB, env.PHOTOS, workspace.id);

      return jsonResponse({ ...workspace, isNew: false });
    },
  },
];
