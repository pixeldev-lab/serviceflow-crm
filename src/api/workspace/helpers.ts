import type { QueryClient } from '@tanstack/react-query';
import type { WorkspaceInterface } from '@shared/types';

import { shouldRetryQuery } from '../query-client';
import { workspaceQueryKeys } from './query-keys';
import { fetchWorkspace } from './workspace-api';

/** A reset keeps the workspace id but starts its time again, so both are in the key. */
export const toWorkspaceKey = (workspace: WorkspaceInterface | undefined): string | null =>
  workspace ? `${workspace.id}:${workspace.createdAt}` : null;

/** The same workspace, started again later than the one known here. */
export const isLaterStart = (workspace: WorkspaceInterface, known: WorkspaceInterface): boolean =>
  workspace.id === known.id && workspace.createdAt > known.createdAt;

/**
 * A reset may be done although its answer was lost or failed. Looks at the workspace again, a few
 * times (the server may still be at it), and returns it when it has been reset. Else throws `error`.
 */
export const findAppliedReset = async (
  queryClient: QueryClient,
  known: WorkspaceInterface | undefined,
  error: unknown,
): Promise<WorkspaceInterface> => {
  // The server refused: nothing was reset.
  if (!known || !shouldRetryQuery(0, error)) {
    throw error;
  }

  try {
    return await queryClient.fetchQuery({
      queryKey: workspaceQueryKeys.resetCheck(known),
      queryFn: async () => {
        const workspace = await fetchWorkspace();

        if (!isLaterStart(workspace, known)) {
          throw new Error('The workspace has not been reset.');
        }

        return workspace;
      },
      retry: shouldRetryQuery,
      staleTime: 0,
      gcTime: 0,
    });
  } catch {
    throw error;
  }
};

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
