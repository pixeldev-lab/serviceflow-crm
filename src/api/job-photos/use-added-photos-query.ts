import { skipToken, useQuery } from '@tanstack/react-query';

import { fetchAddedPhotos } from './job-photos-api';
import { jobPhotosQueryKeys } from './query-keys';
import { useWorkspaceKey } from './use-workspace-key';

/** Every photo the visitor added in this workspace (two dozen at most). */
export const useAddedPhotosQuery = () => {
  const workspaceKey = useWorkspaceKey();

  return useQuery({
    queryKey: jobPhotosQueryKeys.workspace(workspaceKey ?? ''),
    queryFn: workspaceKey ? () => fetchAddedPhotos(workspaceKey) : skipToken,
    // Not the network: works offline, changes only through the mutations and other tabs.
    networkMode: 'always',
    meta: { isLocal: true },
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });
};
