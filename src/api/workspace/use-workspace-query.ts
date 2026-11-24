import { useQuery } from '@tanstack/react-query';

import { workspaceQueryKeys } from './query-keys';
import { fetchWorkspace } from './workspace-api';

export const useWorkspaceQuery = () =>
  useQuery({
    queryKey: workspaceQueryKeys.all,
    // No abort signal on purpose: the first request may create the workspace, so it must
    // never be cancelled and re-sent (e.g. on a StrictMode remount), or a second one is created.
    queryFn: () => fetchWorkspace(),
    staleTime: Infinity,
  });
