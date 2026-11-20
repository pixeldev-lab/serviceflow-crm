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

/**
 * Hard limits far below the R2 free tier (10 GB-month storage, 1M Class A operations a month).
 * Every write is reserved against them before it reaches R2, so the bucket cannot cost money.
 * Reads (Class B, 10M free) are bounded by the Workers Free plan: at most 100k requests a day.
 */
export const R2_BUDGET = {
  storageBytes: 2 * 1024 ** 3,
  classAOperationsPerMonth: 300_000,
} as const;

/** One upload = two puts (photo and thumbnail). */
export const UPLOAD_OPERATIONS = 2;

export const STORAGE_USAGE_KEY = 'storage_bytes';

export const ENSURE_USAGE_ROW_SQL =
  'INSERT INTO r2_usage (key, value) VALUES (?1, 0) ON CONFLICT (key) DO NOTHING';

/** Reserves the operations only if both the month's operations and the storage stay in budget. */
export const RESERVE_OPERATIONS_SQL = `UPDATE r2_usage SET value = value + ?2
  WHERE key = ?1 AND value + ?2 <= ?3
    AND (SELECT value FROM r2_usage WHERE key = ?4) + ?5 <= ?6`;

/** Runs right after the reservation in the same batch: adds the bytes only if it succeeded. */
export const RESERVE_STORAGE_SQL =
  'UPDATE r2_usage SET value = value + ?2 WHERE key = ?1 AND changes() = 1';

export const ADD_USAGE_SQL = 'UPDATE r2_usage SET value = value + ?2 WHERE key = ?1';

export const SET_USAGE_SQL = 'UPDATE r2_usage SET value = ?2 WHERE key = ?1';

/** Uploaded photos of a workspace (their URLs give the R2 keys). */
export const WORKSPACE_UPLOADS_SQL = `SELECT json_extract(p.value, '$.src') AS src,
    json_extract(p.value, '$.thumb') AS thumb
  FROM jobs AS j, json_each(j.photos, '$.before') AS p
  WHERE j.workspace_id = ?1 AND json_extract(p.value, '$.id') LIKE 'pho\\_%' ESCAPE '\\'
  UNION ALL
  SELECT json_extract(p.value, '$.src') AS src, json_extract(p.value, '$.thumb') AS thumb
  FROM jobs AS j, json_each(j.photos, '$.after') AS p
  WHERE j.workspace_id = ?1 AND json_extract(p.value, '$.id') LIKE 'pho\\_%' ESCAPE '\\'`;

/** R2 lists and batch deletes take up to 1000 keys. */
export const R2_PAGE_SIZE = 1000;
