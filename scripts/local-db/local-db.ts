/**
 * Local D1 helpers without interactive prompts.
 * Usage: node scripts/local-db/local-db.ts <migrate|reset>
 *
 * `wrangler d1 migrations apply` asks for confirmation in a terminal; for the local database
 * that prompt only adds a way to end up with an empty database, so it is skipped (CI=true).
 */
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';

import { COMMANDS, DATABASE_NAME, LOCAL_D1_STATE_DIR } from './constants.ts';

type CommandType = (typeof COMMANDS)[number];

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
  run('npx', ['wrangler', 'd1', 'migrations', 'apply', DATABASE_NAME, '--local']);
};

const reset = () => {
  rmSync(LOCAL_D1_STATE_DIR, { recursive: true, force: true });
  migrate();
  run('npm', ['run', 'db:seed']);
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
