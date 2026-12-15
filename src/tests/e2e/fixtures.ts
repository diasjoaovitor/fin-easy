import path from 'node:path'

import { test as base } from '@playwright/test'
import { runnerImport } from 'vite'

type TOrchestrator = typeof import('@/tests/orchestrator')

// Node can't resolve some of the app's imports (e.g. `dayjs/plugin/utc`, with no extension), so the
// orchestrator runs through Vite, as in `pnpm db:seed`
const importOrchestrator = async (): Promise<TOrchestrator> => {
  const { module } = await runnerImport<TOrchestrator>(
    '/src/tests/orchestrator.ts',
    {
      mode: 'development',
      logLevel: 'error',
      // runnerImport ignores vite.config.mts
      resolve: { alias: { '@': path.resolve('src') } }
    }
  )
  return module
}

export const test = base.extend<object, { orchestrator: TOrchestrator }>({
  orchestrator: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires the destructuring
    async ({}, use) => {
      const orchestrator = await importOrchestrator()
      await use(orchestrator)
      await orchestrator.disconnect()
    },
    { scope: 'worker' }
  ]
})

export { expect } from '@playwright/test'
