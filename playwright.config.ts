import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL: 'http://localhost:4173',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort --bypass-lock',
    url: 'http://localhost:4173',
  },
  workers: 2,
})
