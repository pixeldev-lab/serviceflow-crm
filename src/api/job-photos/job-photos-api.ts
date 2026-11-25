import { getStoredPhotos } from './photo-store';
import { getPhotoUrls, releasePhotoUrls } from './photo-urls';
import type { AddedPhotoInterface } from './types';

export const fetchAddedPhotos = async (workspaceKey: string): Promise<AddedPhotoInterface[]> => {
  const photos = await getStoredPhotos(workspaceKey);

  releasePhotoUrls(new Set(photos.map(({ id }) => id)));

  return photos.map((photo) => ({
    id: photo.id,
    jobId: photo.jobId,
    group: photo.group,
    ...getPhotoUrls(photo),
  }));
};
