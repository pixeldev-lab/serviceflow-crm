import { useQuery } from '@tanstack/react-query';

import { workspaceQueryKeys } from './query-keys';
import { fetchWorkspace } from './workspace-api';

export const useWorkspaceQuery = () =>
  useQuery({
    queryKey: workspaceQueryKeys.all,
    queryFn: ({ signal }) => fetchWorkspace(signal),
    staleTime: Infinity,
  });
