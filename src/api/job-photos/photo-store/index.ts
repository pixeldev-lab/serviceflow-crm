export { ADDED_PHOTO_ID_PREFIX } from './constants';
export {
  addStoredPhoto,
  deleteOtherStoredPhotos,
  deleteStoredPhoto,
  getStoredPhotos,
} from './photo-store';
export { PhotoStoreError } from './photo-store-error';
export type {
  NewPhotoInterface,
  PhotoStoreErrorType,
  StoredImageInterface,
  StoredPhotoInterface,
} from './types';
