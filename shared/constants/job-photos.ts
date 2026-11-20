export const JOB_PHOTO_GROUPS = ['before', 'after'] as const;

/** Limits of photo uploads (a public demo: storage and abuse stay small). */
export const JOB_PHOTO_LIMITS = {
  /** Photos per job, before and after together (demo photos count too). */
  perJob: 6,
  /** Uploaded photos per workspace (demo photos do not count). */
  perWorkspace: 30,
  /** Largest stored file; the browser resizes before upload, so real files are far smaller. */
  maxPhotoBytes: 2 * 1024 * 1024,
  maxThumbBytes: 200 * 1024,
  /** Longest side after the browser resize. */
  photoMaxSide: 1600,
  thumbMaxSide: 320,
} as const;

/** Multipart field names of `POST /api/jobs/:id/photos`. */
export const JOB_PHOTO_UPLOAD_FIELDS = {
  group: 'group',
  photo: 'photo',
  thumb: 'thumb',
} as const;

/** Id prefix of uploaded photos (demo photos are named after their file). */
export const UPLOADED_PHOTO_ID_PREFIX = 'pho_';
