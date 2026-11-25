export const JOB_PHOTOS_SQL = 'SELECT photos FROM jobs WHERE workspace_id = ?1 AND id = ?2';

/** Guarded by the photos that were read, so two parallel changes cannot overwrite each other. */
export const UPDATE_JOB_PHOTOS_SQL = `UPDATE jobs
  SET photos = ?3, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
  WHERE workspace_id = ?1 AND id = ?2 AND photos = ?4`;
