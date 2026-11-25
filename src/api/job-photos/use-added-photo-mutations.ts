import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { WorkspaceInterface } from '@shared/types';

import { workspaceQueryKeys } from '../workspace';
import { toWorkspaceKey } from './helpers';
import { addStoredPhoto, deleteStoredPhoto, PhotoStoreError } from './photo-store';
import { photosChannel } from './photos-channel';
import { jobPhotosQueryKeys } from './query-keys';
import type { AddPhotoVariablesType } from './types';

const useOnPhotosChanged = () => {
  const queryClient = useQueryClient();

  return () => {
    photosChannel.announce(null);

    return queryClient.invalidateQueries({ queryKey: jobPhotosQueryKeys.all });
  };
};

export const useAddPhotoMutation = () => {
  const queryClient = useQueryClient();
  const onPhotosChanged = useOnPhotosChanged();

  return useMutation({
    mutationFn: async ({ workspaceKey, ...photo }: AddPhotoVariablesType) => {
      if (!workspaceKey) {
        throw new PhotoStoreError('unavailable');
      }

      const isWorkspaceCurrent = () =>
        toWorkspaceKey(queryClient.getQueryData<WorkspaceInterface>(workspaceQueryKeys.all)) ===
        workspaceKey;

      await addStoredPhoto({ ...photo, workspaceKey, isWorkspaceCurrent });
    },
    networkMode: 'always',
    // Also after a refused photo: another tab may have filled the limit.
    onSettled: onPhotosChanged,
  });
};

export const useDeleteAddedPhotoMutation = () => {
  const onPhotosChanged = useOnPhotosChanged();

  return useMutation({
    mutationFn: deleteStoredPhoto,
    networkMode: 'always',
    onSettled: onPhotosChanged,
  });
};
