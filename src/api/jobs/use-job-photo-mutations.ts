import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { JobDetailsInterface } from '@shared/types';

import { addJobPhoto, deleteJobPhoto } from './jobs-api';
import { jobsQueryKeys } from './query-keys';
import type { DeleteJobPhotoVariablesInterface, JobPhotoUploadInterface } from './types';

/**
 * Photos are shown only on the job page, so a change updates that cached job and marks the lists
 * stale (their rows carry the photos too) without refetching anything else.
 */
const useOnJobPhotosSaved = () => {
  const queryClient = useQueryClient();

  return async (details: JobDetailsInterface) => {
    queryClient.setQueryData(jobsQueryKeys.detail(details.job.id), details);
    await queryClient.invalidateQueries({ queryKey: jobsQueryKeys.lists(), refetchType: 'none' });
  };
};

export const useAddJobPhotoMutation = (jobId: string) => {
  const onSaved = useOnJobPhotosSaved();

  return useMutation({
    mutationFn: (upload: JobPhotoUploadInterface) => addJobPhoto(jobId, upload),
    onSuccess: onSaved,
  });
};

export const useDeleteJobPhotoMutation = () => {
  const onSaved = useOnJobPhotosSaved();

  return useMutation({
    mutationFn: ({ jobId, photoId }: DeleteJobPhotoVariablesInterface) =>
      deleteJobPhoto(jobId, photoId),
    onSuccess: onSaved,
  });
};
