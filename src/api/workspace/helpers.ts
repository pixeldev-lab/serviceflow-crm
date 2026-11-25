import type { QueryClient } from '@tanstack/react-query';
import type { WorkspaceInterface } from '@shared/types';

import { workspaceQueryKeys } from './query-keys';

/** Takes over a reset workspace and refetches everything, since every resource may have changed. */
export const applyWorkspaceReset = (queryClient: QueryClient, workspace: WorkspaceInterface) => {
  queryClient.setQueryData(workspaceQueryKeys.all, workspace);

  return queryClient.invalidateQueries({
    predicate: (query) => query.queryKey[0] !== workspaceQueryKeys.all[0],
  });
};
