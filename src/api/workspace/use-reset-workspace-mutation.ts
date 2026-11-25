import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { WorkspaceInterface } from '@shared/types';

import { applyWorkspaceReset, findAppliedReset } from './helpers';
import { workspaceQueryKeys } from './query-keys';
import { resetWorkspace } from './workspace-api';
import { workspaceChannel } from './workspace-channel';

/** Resets demo data, here and in the visitor's other tabs. */
export const useResetWorkspaceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const known = queryClient.getQueryData<WorkspaceInterface>(workspaceQueryKeys.all);

      try {
        return await resetWorkspace();
      } catch (error) {
        return findAppliedReset(queryClient, known, error);
      }
    },
    onSuccess: async (workspace) => {
      workspaceChannel.announce(workspace);
      await applyWorkspaceReset(queryClient, workspace);
    },
  });
};
