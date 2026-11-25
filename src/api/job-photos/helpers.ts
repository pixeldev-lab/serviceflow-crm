import type { JobPhotoInterface } from '@shared/types';

import { ADDED_PHOTO_ID_PREFIX } from './photo-store';

/** Demo photos are named after their file. */
export const isAddedPhoto = (photo: JobPhotoInterface): boolean =>
  photo.id.startsWith(ADDED_PHOTO_ID_PREFIX);
