import { defineConfig } from '@playwright/test';

/** The page in a browser, against the fake server. Uses the Chrome already installed; nothing is downloaded. */
export default defineConfig({
  testDir: 'test/ui',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:5175', channel: 'chrome', headless: true },
  webServer: { command: 'npm run ui -- --port 5175 --strictPort', url: 'http://localhost:5175', reuseExistingServer: true, timeout: 60_000 },
});
