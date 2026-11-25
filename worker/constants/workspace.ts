import { WORKSPACE_TTL_HOURS } from '@shared/constants';

export const WORKSPACE_COOKIE_NAME = 'sf_workspace';

/** The cookie ends with the workspace (the Worker checks the age on every request anyway). */
export const WORKSPACE_COOKIE_MAX_AGE_SECONDS = WORKSPACE_TTL_HOURS * 60 * 60;

/**
 * Workspaces deleted per cron run. D1 allows 50 queries per Worker run on the free plan (a batch is
 * one): a workspace takes up to 3 and the rest of the run up to 5.
 */
export const CLEANUP_BATCH_SIZE = 14;
