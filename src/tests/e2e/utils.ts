import { expect, type Page } from '@playwright/test'
import dayjs from 'dayjs'

import { months } from '@/constants/months'
import type { TUserData } from '@/tests/orchestrator'

export const signIn = async (page: Page, user: TUserData): Promise<void> => {
  await page.goto('/entrar')
  await page.getByLabel('E-mail').fill(user.email)
  await page.getByLabel('Senha').fill(user.password)
  await page.getByRole('button', { name: 'Entrar' }).click()
}

export const selectOption = async (
  page: Page,
  label: string,
  option: string
): Promise<void> => {
  // The list is virtual, so an option far from the selected one isn't rendered: the select finds
  // it by typing, as with the keyboard
  const combobox = page.getByRole('combobox', { name: label })
  await combobox.press('Enter')
  await combobox.pressSequentially(option)
  await page.getByRole('option', { name: option, exact: true }).click()
}

export const selectPeriod = async (page: Page, date: string): Promise<void> => {
  const period = dayjs(date)
  await selectOption(page, 'Ano', String(period.year()))
  await selectOption(page, 'Mês', months[period.month()])
  await expect(
    page.getByRole('combobox', { name: 'Mês' }).locator('..')
  ).toContainText(months[period.month()])
}
