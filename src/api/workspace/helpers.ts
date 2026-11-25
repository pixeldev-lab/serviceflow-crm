import type { QueryClient } from '@tanstack/react-query';
import type { WorkspaceInterface } from '@shared/types';

import { workspaceQueryKeys } from './query-keys';

/**
 * Takes over a reset workspace. Everything loaded before is dropped, also what closed pages left in
 * the cache, and the open page loads again: no page or form may show data from before the reset.
 * Queries of this browser's own data (`isLocal`) are keyed by the workspace and follow by themselves.
 */
export const applyWorkspaceReset = (queryClient: QueryClient, workspace: WorkspaceInterface) => {
  queryClient.setQueryData(workspaceQueryKeys.all, workspace);

  return queryClient.resetQueries({
    predicate: (query) => query.queryKey[0] !== workspaceQueryKeys.all[0] && !query.meta?.isLocal,
  });
};
