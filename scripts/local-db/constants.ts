export const DATABASE_NAME = 'serviceflow';

/** Where Wrangler and the Cloudflare Vite plugin keep local state (D1 files are in `v3/d1`). */
export const DEFAULT_LOCAL_STATE_DIR = '.wrangler/state';

/**
 * Points the scripts and the dev server at another local state folder, so a run
 * (for example the Playwright tests) gets its own database.
 */
export const LOCAL_STATE_DIR_ENV = 'SF_LOCAL_STATE_DIR';

export const COMMANDS = ['migrate', 'reset'] as const;
