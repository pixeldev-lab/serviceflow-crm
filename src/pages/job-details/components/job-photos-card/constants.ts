import type { PendingUploadsType } from './types';

/** What the file picker offers; Safari converts HEIC photos to JPEG for this list. */
export const PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp';

export const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Larger files are not decoded (a phone photo is 2–8 MB). */
export const MAX_SOURCE_BYTES = 25 * 1024 * 1024;

/** WebP first; browsers that cannot encode it (Safari returns PNG) get JPEG. */
export const ENCODED_TYPES = ['image/webp', 'image/jpeg'] as const;

/** Tried in turn until the file fits its limit. */
export const ENCODE_QUALITIES = [0.82, 0.7, 0.55];

export const EMPTY_PENDING: PendingUploadsType = { before: 0, after: 0 };

export const PHOTO_GROUP_LABELS = { before: 'Before', after: 'After' } as const;

export const PHOTO_ERROR_MESSAGES = {
  type: 'Choose a JPEG, PNG or WebP image.',
  size: 'Choose an image under 25 MB.',
  decode: 'This image could not be read. Try a JPEG, PNG or WebP file.',
  encode: 'This image could not be prepared for upload. Try another one.',
} as const;
