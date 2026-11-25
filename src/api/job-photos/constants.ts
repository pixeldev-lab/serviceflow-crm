import type { AddedPhotoInterface } from './types';

export const PHOTOS_CHANNEL_NAME = 'serviceflow:job-photos';

/** Stable while the photos load or when the browser refuses to keep any. */
export const NO_PHOTOS: AddedPhotoInterface[] = [];
