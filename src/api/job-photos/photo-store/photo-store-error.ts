import type { PhotoStoreErrorType } from './types';

/** Why the browser did not keep a photo. */
export class PhotoStoreError extends Error {
  readonly code: PhotoStoreErrorType;

  constructor(code: PhotoStoreErrorType) {
    super(code);
    this.name = 'PhotoStoreError';
    this.code = code;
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
