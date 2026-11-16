export const DATABASE_NAME = 'serviceflow';

/** Where Wrangler and the Cloudflare Vite plugin keep the local D1 SQLite files. */
export const LOCAL_D1_STATE_DIR = '.wrangler/state/v3/d1';

export const COMMANDS = ['migrate', 'reset'] as const;
