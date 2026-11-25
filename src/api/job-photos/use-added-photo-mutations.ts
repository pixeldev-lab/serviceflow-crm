import { useMutation, useQueryClient } from '@tanstack/react-query';

import { addStoredPhoto, deleteStoredPhoto, PhotoStoreError } from './photo-store';
import { photosChannel } from './photos-channel';
import { jobPhotosQueryKeys } from './query-keys';
import type { AddPhotoVariablesType } from './types';
import { useWorkspaceKey } from './use-workspace-key';

const useOnPhotosChanged = () => {
  const queryClient = useQueryClient();

  return () => {
    photosChannel.announce(null);

    return queryClient.invalidateQueries({ queryKey: jobPhotosQueryKeys.all });
  };
};

export const useAddPhotoMutation = () => {
  const workspaceKey = useWorkspaceKey();
  const onPhotosChanged = useOnPhotosChanged();

  return useMutation({
    mutationFn: async (variables: AddPhotoVariablesType) => {
      if (!workspaceKey) {
        throw new PhotoStoreError('unavailable');
      }

      await addStoredPhoto({ ...variables, workspaceKey });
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
