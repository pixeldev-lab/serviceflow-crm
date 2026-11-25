import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { deleteOtherStoredPhotos } from './photo-store';
import { photosChannel } from './photos-channel';
import { jobPhotosQueryKeys } from './query-keys';
import { useAddedPhotosQuery } from './use-added-photos-query';
import { useWorkspaceKey } from './use-workspace-key';

/**
 * For the whole app: loads the photos before a job opens, follows other tabs and removes photos of
 * earlier workspaces (at the start and after a reset; never by the local clock).
 */
export const useAddedPhotosSync = () => {
  const queryClient = useQueryClient();
  const workspaceKey = useWorkspaceKey();

  useAddedPhotosQuery();

  useEffect(() => {
    if (workspaceKey) {
      queryClient.removeQueries({ queryKey: jobPhotosQueryKeys.all, type: 'inactive' });
      // A browser that keeps nothing has nothing to remove.
      deleteOtherStoredPhotos(workspaceKey).catch(() => undefined);
    }
  }, [queryClient, workspaceKey]);

  useEffect(
    () =>
      photosChannel.subscribe(() => {
        void queryClient.invalidateQueries({ queryKey: jobPhotosQueryKeys.all });
      }),
    [queryClient],
  );
};
