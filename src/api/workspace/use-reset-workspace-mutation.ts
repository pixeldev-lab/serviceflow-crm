import { useMutation, useQueryClient } from '@tanstack/react-query';

import { applyWorkspaceReset } from './helpers';
import { resetWorkspace } from './workspace-api';
import { workspaceChannel } from './workspace-channel';

/** Resets demo data, here and in the visitor's other tabs. */
export const useResetWorkspaceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetWorkspace,
    onSuccess: async (workspace) => {
      workspaceChannel.announce(workspace);
      await applyWorkspaceReset(queryClient, workspace);
    },
  });
};
