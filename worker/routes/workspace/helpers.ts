import type { WorkspaceInterface } from '@shared/types';

import { WORKSPACE_COOKIE_MAX_AGE_SECONDS, WORKSPACE_COOKIE_NAME } from '../../constants';
import { jsonResponse, serializeCookie } from '../../helpers';

/** The workspace with a cookie whose time starts now (a new workspace or a reset). */
export const startedWorkspaceResponse = (workspace: WorkspaceInterface): Response =>
  jsonResponse(workspace, {
    headers: {
      'Set-Cookie': serializeCookie(
        WORKSPACE_COOKIE_NAME,
        workspace.id,
        WORKSPACE_COOKIE_MAX_AGE_SECONDS,
      ),
    },
  });
