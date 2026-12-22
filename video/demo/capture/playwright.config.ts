import { defineConfig } from '@playwright/test';

/** Takes crisp pictures of the real page, served by its own fake server, for the video. Run from the repository root. */
export default defineConfig({
  testDir: '.',
  testMatch: 'capture.spec.ts',
  workers: 1,
  timeout: 120_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:5175', channel: 'chrome', headless: true, viewport: { width: 1000, height: 1100 }, deviceScaleFactor: 2 },
  webServer: { command: 'npm run ui -- --port 5175 --strictPort', cwd: '../../..', url: 'http://localhost:5175', reuseExistingServer: true, timeout: 60_000 },
});
