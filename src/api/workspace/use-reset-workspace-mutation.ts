import { useMutation, useQueryClient } from '@tanstack/react-query';

import { applyWorkspaceReset } from './helpers';
import { resetWorkspace } from './workspace-api';
import { announceWorkspaceReset } from './workspace-channel';

/** Resets demo data, here and in the visitor's other tabs. */
export const useResetWorkspaceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetWorkspace,
    onSuccess: async (workspace) => {
      announceWorkspaceReset(workspace);
      await applyWorkspaceReset(queryClient, workspace);
    },
  });
};
