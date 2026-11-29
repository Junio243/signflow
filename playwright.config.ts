import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:3179'

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  timeout: 45_000,
  use: {
    baseURL,
    channel: process.env.CI ? undefined : 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run start:local -- --port 3179',
    url: baseURL + '/local',
    timeout: 30_000,
  },
})
