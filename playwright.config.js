import { defineConfig, devices } from '@playwright/test';
import { BACKEND_PORT, BACKEND_URL, FRONTEND_PORT, FRONTEND_URL } from './e2e/environment.js';

const gracefulShutdown = { signal: 'SIGTERM', timeout: 15_000 };

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/seed.js',
  // Tests share one database, seeded once per run.
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: FRONTEND_URL,
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // A touch screen; the other tests set the size of the screen on their own.
    { name: 'phone', testMatch: /(smoke|journey)\.spec\.js$/, use: { ...devices['Pixel 7'] } },
  ],
  // Dedicated ports and no reuse, so tests never run against a developer's own instance.
  webServer: [
    {
      name: 'backend',
      command: 'node e2e/start-backend.js',
      url: `${BACKEND_URL}/api/user/food/search/by-text?text=ready`,
      timeout: 300_000,
      reuseExistingServer: false,
      stdout: 'pipe',
      gracefulShutdown,
      env: { E2E_BACKEND_PORT: String(BACKEND_PORT) },
    },
    {
      name: 'frontend',
      command: `npx vite build --mode development --outDir dist-e2e && npx vite preview --outDir dist-e2e --host localhost --port ${FRONTEND_PORT} --strictPort`,
      url: FRONTEND_URL,
      timeout: 120_000,
      reuseExistingServer: false,
      gracefulShutdown,
      env: { VITE_WELL_EATER_BACKEND_URL: BACKEND_URL },
    },
  ],
});
