import { JOB_PHOTO_LIMITS } from '@shared/constants';

/** Every upload of a workspace sits under `ws/<workspaceId>/`, so it can be deleted by prefix. */
export const PHOTO_KEY_PREFIX = 'ws';

/** Public path of an upload; the file name is the R2 key inside the workspace prefix. */
export const PHOTO_URL_PREFIX = '/api/photos/';

/** `pho_3f9a1c2b7d4e.webp`, `pho_3f9a1c2b7d4e-thumb.jpg`. */
export const PHOTO_FILE_PATTERN = /^pho_[0-9a-f]{12}(-thumb)?\.(webp|jpg)$/;

export const THUMB_SUFFIX = '-thumb';

/** Both files plus the multipart framing. */
export const MAX_UPLOAD_BODY_BYTES =
  JOB_PHOTO_LIMITS.maxPhotoBytes + JOB_PHOTO_LIMITS.maxThumbBytes + 64 * 1024;

/** Uploads never change (a new photo gets a new id), and only the workspace may see them. */
export const PHOTO_CACHE_CONTROL = 'private, max-age=31536000, immutable';

export const R2_DELETE_BATCH_SIZE = 1000;

export const JOB_PHOTOS_SQL = 'SELECT status, photos FROM jobs WHERE workspace_id = ?1 AND id = ?2';

/** Uploaded photos (ids `pho_…`) across the workspace's jobs. */
export const UPLOADED_PHOTOS_COUNT_SQL = `SELECT COUNT(*) AS count
  FROM jobs AS j, json_each(j.photos, '$.before') AS b
  WHERE j.workspace_id = ?1 AND json_extract(b.value, '$.id') LIKE 'pho\\_%' ESCAPE '\\'
  UNION ALL
  SELECT COUNT(*) AS count
  FROM jobs AS j, json_each(j.photos, '$.after') AS a
  WHERE j.workspace_id = ?1 AND json_extract(a.value, '$.id') LIKE 'pho\\_%' ESCAPE '\\'`;

/** Guarded by the photos that were read, so two parallel changes cannot overwrite each other. */
export const UPDATE_JOB_PHOTOS_SQL = `UPDATE jobs
  SET photos = ?3, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
  WHERE workspace_id = ?1 AND id = ?2 AND photos = ?4`;
