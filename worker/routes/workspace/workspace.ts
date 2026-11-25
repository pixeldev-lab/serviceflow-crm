import { API_ROUTES } from '@shared/constants';

import { jsonResponse } from '../../helpers';
import type { RouteType } from '../../router';
import { openWorkspace, resetWorkspace } from '../../services';
import { startedWorkspaceResponse } from './helpers';

export const WORKSPACE_ROUTES: RouteType[] = [
  {
    // Public: the only request that may create a workspace.
    method: 'GET',
    path: API_ROUTES.workspace,
    scope: 'public',
    handler: async ({ env, request }) => {
      const workspace = await openWorkspace(env.DB, request);

      return workspace.isNew ? startedWorkspaceResponse(workspace) : jsonResponse(workspace);
    },
  },
  {
    method: 'POST',
    path: API_ROUTES.workspaceReset,
    scope: 'workspace',
    handler: async ({ env, workspace }) =>
      startedWorkspaceResponse(await resetWorkspace(env.DB, env.PHOTOS, workspace.id)),
  },
];
