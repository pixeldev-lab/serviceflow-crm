import type { StoredImageInterface, StoredPhotoInterface } from './photo-store';
import type { PhotoUrlsType } from './types';

/** One pair of object URLs per photo, so a refetch does not reload images that stay. */
const urls = new Map<string, PhotoUrlsType>();

const createUrl = ({ bytes, type }: StoredImageInterface) =>
  URL.createObjectURL(new Blob([bytes], { type }));

export const getPhotoUrls = ({ id, photo, thumb }: StoredPhotoInterface): PhotoUrlsType => {
  const known = urls.get(id);

  if (known) {
    return known;
  }

  const created = { src: createUrl(photo), thumb: createUrl(thumb) };
  urls.set(id, created);

  return created;
};

/** Frees the memory of photos that are gone. */
export const releasePhotoUrls = (keptIds: Set<string>) => {
  for (const [id, { src, thumb }] of urls) {
    if (!keptIds.has(id)) {
      URL.revokeObjectURL(src);
      URL.revokeObjectURL(thumb);
      urls.delete(id);
    }
  }
};
