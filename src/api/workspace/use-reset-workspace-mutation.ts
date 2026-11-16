import { useMutation, useQueryClient } from '@tanstack/react-query';

import { workspaceQueryKeys } from './query-keys';
import { resetWorkspace } from './workspace-api';

/** Resets demo data and refetches everything, since every resource may have changed. */
export const useResetWorkspaceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetWorkspace,
    onSuccess: async (workspace) => {
      queryClient.setQueryData(workspaceQueryKeys.all, workspace);
      await queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] !== workspaceQueryKeys.all[0],
      });
    },
  });
};
