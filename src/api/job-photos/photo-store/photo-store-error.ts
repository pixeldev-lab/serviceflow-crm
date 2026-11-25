import { PHOTO_STORE_ERROR_MESSAGES } from './constants';
import type { PhotoStoreErrorType } from './types';

/** Why the browser did not keep a photo; the message is for the user. */
export class PhotoStoreError extends Error {
  constructor(code: PhotoStoreErrorType) {
    super(PHOTO_STORE_ERROR_MESSAGES[code]);
    this.name = 'PhotoStoreError';
  }
}

/** Any failure of IndexedDB in terms of the user. */
export const toPhotoStoreError = (error: unknown): PhotoStoreError => {
  if (error instanceof PhotoStoreError) {
    return error;
  }

  const isQuota = error instanceof DOMException && error.name === 'QuotaExceededError';

  return new PhotoStoreError(isQuota ? 'quota' : 'unavailable');
};
