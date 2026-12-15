import dayjs from 'dayjs'
// Node only resolves the plugin with its extension
import utc from 'dayjs/plugin/utc.js'

import { expect, test } from './fixtures'
import { selectPeriod, signIn } from './utils'

dayjs.extend(utc)

// The app's period is in UTC (src/utils/datetime.ts)
const today = dayjs.utc().format('YYYY-MM-DD')
const previousMonth = dayjs.utc().subtract(1, 'month').format('YYYY-MM-DD')

test.beforeEach(async ({ page, orchestrator }) => {
  const user = await orchestrator.createVerifiedUser()
  await signIn(page, user)
  await expect(page.getByRole('heading', { name: 'Carteira' })).toBeVisible()
})

test('shows only the expenses, grouped by category', async ({
  page,
  orchestrator
}) => {
  await orchestrator.populateDatabase([
    orchestrator.createFinanceData({
      type: '-',
      category: 'Alimentação',
      description: 'Mercado',
      value: 300,
      date: today
    }),
    orchestrator.createFinanceData({
      type: '-',
      category: 'Lazer',
      description: 'Cinema',
      value: 100,
      date: today
    }),
    orchestrator.createFinanceData({
      type: '+',
      category: 'Salário',
      description: 'Salário da empresa',
      value: 1000,
      date: today
    })
  ])
  await page.goto('/saidas')

  await expect(page.getByRole('heading', { name: 'Saídas' })).toBeVisible()
  await expect(page.getByText('R$ 400,00')).toBeVisible()
  await expect(
    page.getByRole('progressbar', { name: 'Alimentação: 75% do total' })
  ).toBeVisible()
  await expect(
    page.getByRole('progressbar', { name: 'Lazer: 25% do total' })
  ).toBeVisible()
  await expect(page.getByText('Mercado')).toBeVisible()
  await expect(page.getByText('Cinema')).toBeVisible()
  await expect(page.getByText('Salário da empresa')).toBeHidden()
})

test('creates an income with the type already selected', async ({ page }) => {
  await page.goto('/entradas')
  await page.getByRole('button', { name: 'Novo lançamento' }).click()

  await expect(page.getByRole('radio', { name: 'Entrada' })).toBeChecked()

  await page.getByRole('radio', { name: 'Salário', exact: true }).check()
  await page.getByLabel('Descrição').fill('Salário da empresa')
  await page.getByLabel('Valor').fill('512345')
  await page.getByRole('button', { name: 'Salvar' }).click()

  await expect(page.getByRole('status')).toHaveText(
    'Lançamento criado com sucesso!'
  )
  await expect(page.getByText('Salário da empresa')).toBeVisible()
  await expect(
    page.getByRole('progressbar', { name: 'Salário: 100% do total' })
  ).toBeVisible()
})

test('keeps the selected period when changing pages', async ({
  page,
  orchestrator
}) => {
  await orchestrator.populateDatabase([
    orchestrator.createFinanceData({
      type: '-',
      description: 'Anterior',
      date: previousMonth
    })
  ])
  await selectPeriod(page, previousMonth)

  await page.getByRole('button', { name: 'Abrir menu' }).click()
  await page.getByRole('link', { name: 'Saídas' }).click()

  await expect(page.getByRole('heading', { name: 'Saídas' })).toBeVisible()
  await expect(page.getByText('Anterior')).toBeVisible()
})
