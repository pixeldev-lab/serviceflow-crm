import type { PhotoStoreErrorType } from '@/api';

import type { JobPhotoAddErrorType, PendingPhotosType } from './types';

/** Limits of photos (they live in the visitor's browser, so storage stays small). */
export const JOB_PHOTO_LIMITS = {
  /** Photos per group (before, after) of a job; demo photos count too. */
  perGroup: 6,
  /** Added photos per workspace (demo photos do not count). */
  perWorkspace: 24,
  /** Largest stored file; photos are resized first, so real files are 0.2–0.4 MB. */
  maxPhotoBytes: 1024 * 1024,
  maxThumbBytes: 100 * 1024,
  /** Longest side after the resize. */
  photoMaxSide: 1600,
  thumbMaxSide: 320,
} as const;

/** Why a photo cannot be added (a full group: `getGroupFullMessage`). */
export const JOB_PHOTO_ADD_ERROR_MESSAGES: Record<
  Exclude<JobPhotoAddErrorType, 'group_full'>,
  string
> = {
  cancelled: 'Photos cannot be added to a cancelled job.',
  not_started: 'After photos can be added once the job is in progress.',
  workspace_full: `This demo can hold up to ${JOB_PHOTO_LIMITS.perWorkspace} added photos. Delete an added photo to add another.`,
};

/** Why the browser did not keep a photo (a full group: `getGroupFullMessage`). */
export const PHOTO_STORE_ERROR_MESSAGES: Record<
  Exclude<PhotoStoreErrorType, 'group_full' | 'workspace_changed'>,
  string
> = {
  unavailable:
    'The photo was not saved: this browser blocks storage. Try a regular (not private) window.',
  quota:
    'The photo was not saved: this browser is out of storage space. Free some space and try again.',
  workspace_full: JOB_PHOTO_ADD_ERROR_MESSAGES.workspace_full,
};

/** What the file picker offers; Safari converts HEIC photos to JPEG for this list. */
export const PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp';

export const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Larger files are not decoded (a phone photo is 2–8 MB). */
export const MAX_SOURCE_BYTES = 25 * 1024 * 1024;

/** WebP first; browsers that cannot encode it (Safari returns PNG) get JPEG. */
export const ENCODED_TYPES = ['image/webp', 'image/jpeg'] as const;

/** Tried in turn until the file fits its limit. */
export const ENCODE_QUALITIES = [0.82, 0.7, 0.55];

export const EMPTY_PENDING: PendingPhotosType = { before: 0, after: 0 };

export const PHOTO_GROUP_LABELS = { before: 'Before', after: 'After' } as const;

export const PHOTO_ERROR_MESSAGES = {
  type: 'Choose a JPEG, PNG or WebP image.',
  size: 'Choose an image under 25 MB.',
  decode: 'This image could not be read. Try a JPEG, PNG or WebP file.',
  encode: 'This image could not be prepared. Try another one.',
  delete: 'The photo was not deleted. Please try again.',
} as const;
