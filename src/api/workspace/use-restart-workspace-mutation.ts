import { useMutation, useQueryClient } from '@tanstack/react-query';

import { startWorkspaceSession } from '../client';
import { openWorkspace } from './open-workspace';
import { workspaceQueryKeys } from './query-keys';
import type { OpenFirstPageType } from './types';
import { fetchWorkspace } from './workspace-api';

/**
 * Opens a new workspace after the old one expired (or the one another tab has opened meanwhile).
 * The app is not rendered until the session starts, so no page sees data of both workspaces.
 */
export const useRestartWorkspaceMutation = (openFirstPage: OpenFirstPageType) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      openWorkspace(async () => {
        const workspace = await fetchWorkspace();

        await openFirstPage();

        return workspace;
      }),
    onSuccess: (workspace) => {
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== workspaceQueryKeys.all[0],
      });
      queryClient.setQueryData(workspaceQueryKeys.all, workspace);
      startWorkspaceSession(workspace.id);
    },
  });
};
