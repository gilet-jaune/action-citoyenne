import { defineConfig, devices } from '@playwright/test';

// Tests dans un vrai navigateur, contre le site construit (npm run build) servi en local.
// En local on utilise le Chrome installé ; en CI, Chromium installé par Playwright.
const channel = process.env.CI ? undefined : 'chrome';
const PORT = 4321;

export default defineConfig({
  testDir: './tests',
  testIgnore: '**/unit/**', // tests unitaires : Vitest
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'fr-FR',
    colorScheme: 'light',
  },
  webServer: {
    command: `npx astro preview --port ${PORT} --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'desktop', testIgnore: ['**/unit/**', /mobile\.spec\.ts/], use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1280, height: 860 } } },
    { name: 'mobile', testMatch: /mobile\.spec\.ts/, use: { ...devices['Pixel 7'], channel } },
  ],
});
