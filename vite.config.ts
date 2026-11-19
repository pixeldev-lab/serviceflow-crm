import { fileURLToPath, URL } from 'node:url';

import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const stateDir = process.env.SF_LOCAL_STATE_DIR;

export default defineConfig({
  plugins: [
    react(),
    // SF_LOCAL_STATE_DIR gives a run its own local D1 (Playwright); see scripts/local-db.
    cloudflare({ persistState: stateDir ? { path: stateDir } : true }),
  ],
  css: {
    modules: {
      localsConvention: 'camelCaseOnly',
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@shared': fileURLToPath(new URL('./shared', import.meta.url)),
    },
  },
});
