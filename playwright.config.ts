import { defineConfig, devices } from '@playwright/test'

// The workers inherit it, and runnerImport takes the VITE_* variables from process.env
process.loadEnvFile('.env.development')

const PORT = 4173
const BASE_URL = `http://localhost:${PORT}`
const OUT_DIR = 'node_modules/.cache/e2e-dist'

export default defineConfig({
  testDir: 'src/tests/e2e',
  tsconfig: './tsconfig.app.json',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  expect: { timeout: 15_000 },
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // A build in development mode, which talks to the emulators: the dev server serves each module
  // apart and slows the parallel tests down to the timeout
  webServer: {
    command: `vite build --mode development --outDir ${OUT_DIR} --emptyOutDir && vite preview --outDir ${OUT_DIR} --port ${PORT} --strictPort`,
    url: BASE_URL
  }
})
