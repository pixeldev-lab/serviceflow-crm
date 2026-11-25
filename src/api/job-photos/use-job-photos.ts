import type { JobInterface, JobPhotosInterface } from '@shared/types';

import { NO_PHOTOS } from './constants';
import { useAddedPhotosQuery } from './use-added-photos-query';

/** The job's demo photos, then the ones the visitor added, and how many the workspace has. */
export const useJobPhotos = (job: JobInterface) => {
  const { data: addedPhotos = NO_PHOTOS } = useAddedPhotosQuery();
  const ownPhotos = addedPhotos.filter(({ jobId }) => jobId === job.id);
  const photos: JobPhotosInterface = {
    before: [...job.photos.before, ...ownPhotos.filter(({ group }) => group === 'before')],
    after: [...job.photos.after, ...ownPhotos.filter(({ group }) => group === 'after')],
  };

  return { photos, addedCount: addedPhotos.length };
};
