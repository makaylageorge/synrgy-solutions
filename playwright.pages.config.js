import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests-pages',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4173/synrgy-solutions/', browserName: 'chromium' },
  webServer: {
    command: 'npm run build -- --mode pages && npx vite preview --mode pages --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/synrgy-solutions/',
    timeout: 60000,
  },
});
