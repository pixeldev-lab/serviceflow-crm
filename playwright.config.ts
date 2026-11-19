import { defineConfig, devices } from '@playwright/test';

const PORT = 5198;
const BASE_URL = `http://localhost:${PORT}`;

/**
 * Smoke tests of the key flows against the dev server with its own local database.
 * The database is recreated before every run, so the user's dev data is never touched
 * and the workspace creation rate limit (per IP and hour) starts from zero.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    locale: 'en-US',
    // The demo works in UTC; the browser uses it too, so "today" matches the server.
    timezoneId: 'UTC',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    command: `node scripts/local-db/local-db.ts reset && npx vite --port ${PORT} --strictPort`,
    url: BASE_URL,
    env: { SF_LOCAL_STATE_DIR: '.wrangler/e2e-state' },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
