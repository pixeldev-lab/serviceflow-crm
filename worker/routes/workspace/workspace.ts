import { jsonResponse } from '../../helpers';
import type { RouteType } from '../../router';
import { resetWorkspace } from '../../services';

export const WORKSPACE_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: '/api/workspace',
    scope: 'workspace',
    handler: ({ workspace }) => jsonResponse(workspace),
  },
  {
    method: 'POST',
    path: '/api/workspace/reset',
    scope: 'workspace',
    handler: async ({ env, workspace }) => {
      await resetWorkspace(env.DB, workspace.id);

      return jsonResponse({ ...workspace, isNew: false });
    },
  },
];
