/**
 * Local D1 helpers without interactive prompts.
 * Usage: node scripts/local-db/local-db.ts <migrate|reset>
 *
 * `wrangler d1 migrations apply` asks for confirmation in a terminal; for the local database
 * that prompt only adds a way to end up with an empty database, so it is skipped (CI=true).
 * Set SF_LOCAL_STATE_DIR to work on a database in another folder (the dev server reads it too).
 */
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join } from 'node:path';

import {
  COMMANDS,
  DATABASE_NAME,
  DEFAULT_LOCAL_STATE_DIR,
  LOCAL_STATE_DIR_ENV,
} from './constants.ts';
import { OUTPUT_FILE as SEED_FILE } from '../generate-seed/constants.ts';

type CommandType = (typeof COMMANDS)[number];

const stateDir = process.env[LOCAL_STATE_DIR_ENV] || DEFAULT_LOCAL_STATE_DIR;
const localArgs = ['--local', '--persist-to', stateDir];

const run = (command: string, args: string[]) => {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: { ...process.env, CI: 'true' },
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
};

const migrate = () => {
  run('npx', ['wrangler', 'd1', 'migrations', 'apply', DATABASE_NAME, ...localArgs]);
};

const seed = () => {
  run('node', ['scripts/generate-seed/generate-seed.ts']);
  run('npx', ['wrangler', 'd1', 'execute', DATABASE_NAME, ...localArgs, `--file=${SEED_FILE}`]);
};

const reset = () => {
  rmSync(join(stateDir, 'v3', 'd1'), { recursive: true, force: true });
  migrate();
  seed();
  console.log('\nLocal database recreated. Restart `npm run dev` if it is running.');
};

const command = process.argv[2];

if (!COMMANDS.includes(command as CommandType)) {
  console.error(`Usage: node scripts/local-db/local-db.ts <${COMMANDS.join('|')}>`);
  process.exit(1);
}

if (command === 'migrate') {
  migrate();
} else {
  reset();
}
