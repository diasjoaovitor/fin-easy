import type { Page } from '@playwright/test'
import dayjs from 'dayjs'
// Node only resolves the plugin with its extension
import utc from 'dayjs/plugin/utc.js'

import { expect, test } from './fixtures'
import { selectOption, selectPeriod, signIn } from './utils'

dayjs.extend(utc)

// The app's period is in UTC (src/utils/datetime.ts)
const today = dayjs.utc().format('YYYY-MM-DD')
const nextMonth = dayjs.utc().add(1, 'month').format('YYYY-MM-DD')
const previousMonth = dayjs.utc().subtract(1, 'month').format('YYYY-MM-DD')

const openFinance = async (page: Page, description: string): Promise<void> => {
  await page.getByText(description).click()
  await expect(
    page.getByRole('dialog', { name: 'Editar lançamento', exact: true })
  ).toBeVisible()
}

const deleteOpenedFinance = async (page: Page): Promise<void> => {
  await page.getByRole('button', { name: 'Excluir' }).click()
  await page.getByRole('button', { name: 'Sim' }).click()
  await expect(page.getByRole('status')).toHaveText(
    'Lançamento excluído com sucesso!'
  )
}

test.beforeEach(async ({ page, orchestrator }) => {
  const user = await orchestrator.createVerifiedUser()
  await signIn(page, user)
  await expect(page.getByRole('heading', { name: 'Carteira' })).toBeVisible()
})

test('creates a simple finance', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo lançamento' }).click()
  await page.getByRole('radio', { name: 'Entrada' }).check()
  await page.getByRole('radio', { name: 'Salário', exact: true }).check()
  await page.getByLabel('Descrição').fill('Salário da empresa')
  await page.getByLabel('Valor').fill('512345')
  await page.getByRole('button', { name: 'Salvar' }).click()

  await expect(page.getByRole('status')).toHaveText(
    'Lançamento criado com sucesso!'
  )
  await expect(page.getByText('Salário da empresa')).toBeVisible()
  await expect(page.getByText('R$ 5.123,45').first()).toBeVisible()
})

test('selects the category with the arrow keys', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo lançamento' }).click()
  await page.getByRole('radio', { name: 'Entrada' }).check()
  const categories = page.getByRole('radiogroup', { name: 'Categoria' })
  await categories.getByRole('radio', { name: 'Salário' }).focus()

  await page.keyboard.press('ArrowDown')
  await expect(categories.getByRole('radio', { name: 'Outros' })).toBeChecked()
  await expect(categories.getByRole('radio', { name: 'Outros' })).toBeFocused()

  await page.keyboard.press('ArrowDown')
  await expect(categories.getByRole('radio', { name: 'Bônus' })).toBeChecked()

  await page.keyboard.press('ArrowLeft')
  await expect(categories.getByRole('radio', { name: 'Outros' })).toBeChecked()
  await expect(categories.getByRole('radio', { checked: true })).toHaveCount(1)
})

test('creates a recurring finance', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo lançamento' }).click()
  await page.getByLabel('Descrição').fill('Academia')
  await page.getByLabel('Valor').fill('9990')
  await page.getByRole('button', { name: 'Adicionar recorrência' }).click()
  await selectOption(page, 'Frequência', 'Mensal')
  await page.getByLabel('Repetir').fill('3')
  await page.getByRole('button', { name: 'Salvar' }).click()

  await expect(page.getByRole('status')).toHaveText(
    'Lançamento criado com sucesso!'
  )
  await expect(page.getByText('Academia 1/3')).toBeVisible()

  await selectPeriod(page, nextMonth)
  await expect(page.getByText('Academia 2/3')).toBeVisible()
})

test('edits a simple finance', async ({ page, orchestrator }) => {
  await orchestrator.populateDatabase([
    orchestrator.createFinanceData({ description: 'Mercado', date: today })
  ])
  await page.reload()

  await openFinance(page, 'Mercado')
  await page.getByLabel('Descrição').fill('Feira')
  await page.getByRole('button', { name: 'Salvar' }).click()

  await expect(page.getByRole('status')).toHaveText(
    'Lançamento editado com sucesso!'
  )
  await expect(page.getByText('Feira')).toBeVisible()
  await expect(page.getByText('Mercado')).toBeHidden()
})

test('edits every finance of a recurrence', async ({ page, orchestrator }) => {
  await orchestrator.populateDatabase([
    orchestrator.createFinanceData({
      description: 'Internet',
      date: today,
      frequency: 'MONTHLY',
      numberOfRepeats: 2
    })
  ])
  await page.reload()

  await openFinance(page, 'Internet')
  await page.getByLabel('Descrição').fill('Fibra')
  await page.getByRole('button', { name: 'Salvar' }).click()

  await expect(page.getByRole('status')).toHaveText(
    'Lançamento editado com sucesso!'
  )
  await expect(page.getByText('Fibra 1/2')).toBeVisible()

  await selectPeriod(page, nextMonth)
  await expect(page.getByText('Fibra 2/2')).toBeVisible()
})

test('deletes a simple finance', async ({ page, orchestrator }) => {
  await orchestrator.populateDatabase([
    orchestrator.createFinanceData({ description: 'Cinema', date: today })
  ])
  await page.reload()

  await openFinance(page, 'Cinema')
  await deleteOpenedFinance(page)

  await expect(page.getByText('Nenhum lançamento encontrado')).toBeVisible()
})

test('deletes every finance of a recurrence', async ({
  page,
  orchestrator
}) => {
  await orchestrator.populateDatabase([
    orchestrator.createFinanceData({
      description: 'Streaming',
      date: today,
      frequency: 'MONTHLY',
      numberOfRepeats: 2
    })
  ])
  await page.reload()

  await openFinance(page, 'Streaming')
  await deleteOpenedFinance(page)
  await expect(page.getByText('Nenhum lançamento encontrado')).toBeVisible()

  await selectPeriod(page, nextMonth)
  await expect(page.getByText('Nenhum lançamento encontrado')).toBeVisible()
})

test('shows the finances of the selected period', async ({
  page,
  orchestrator
}) => {
  await orchestrator.populateDatabase([
    orchestrator.createFinanceData({ description: 'Atual', date: today }),
    orchestrator.createFinanceData({
      description: 'Anterior',
      date: previousMonth
    })
  ])
  await page.reload()

  await expect(page.getByText('Atual')).toBeVisible()
  await expect(page.getByText('Anterior')).toBeHidden()

  await selectPeriod(page, previousMonth)

  await expect(page.getByText('Anterior')).toBeVisible()
  await expect(page.getByText('Atual')).toBeHidden()
})
