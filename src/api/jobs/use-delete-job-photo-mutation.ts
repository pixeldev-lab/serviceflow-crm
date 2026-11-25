import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteJobPhoto } from './jobs-api';
import { jobsQueryKeys } from './query-keys';
import type { DeleteJobPhotoVariablesInterface } from './types';

/**
 * Deletes a demo photo. Photos are shown only on the job page, so the change updates that cached
 * job and marks the lists stale (their rows carry the photos too) without refetching anything else.
 */
export const useDeleteJobPhotoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, photoId }: DeleteJobPhotoVariablesInterface) =>
      deleteJobPhoto(jobId, photoId),
    onSuccess: async (details) => {
      queryClient.setQueryData(jobsQueryKeys.detail(details.job.id), details);
      await queryClient.invalidateQueries({ queryKey: jobsQueryKeys.lists(), refetchType: 'none' });
    },
  });
};
