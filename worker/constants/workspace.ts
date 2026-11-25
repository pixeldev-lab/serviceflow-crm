export const WORKSPACE_COOKIE_NAME = 'sf_workspace';

/** Cookie lifetime; the workspace itself expires after WORKSPACE_TTL_HOURS of inactivity. */
export const WORKSPACE_COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export const WORKSPACE_TTL_HOURS = 48;

/** last_seen_at is refreshed at most this often to save D1 writes. */
export const LAST_SEEN_REFRESH_MINUTES = 10;

/**
 * Workspaces deleted per cron run. D1 allows 50 queries per Worker run on the free plan (a batch is
 * one): a workspace takes up to 3 and the rest of the run up to 5.
 */
export const CLEANUP_BATCH_SIZE = 14;
