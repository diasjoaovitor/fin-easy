import { expect, test } from './fixtures'
import { signIn } from './utils'

test('signs up and asks for the email verification', async ({
  page,
  orchestrator
}) => {
  const user = orchestrator.createUserData()

  await page.goto('/cadastro')
  await page.getByLabel('E-mail').fill(user.email)
  await page.getByLabel('Senha', { exact: true }).fill(user.password)
  await page.getByLabel('Confirme a senha').fill(user.password)
  await page.getByRole('button', { name: 'Criar conta' }).click()

  await expect(page).toHaveURL('/verificar-email')
  await expect(page.getByText(user.email)).toBeVisible()
})

test('opens the wallet once the email is verified', async ({
  page,
  orchestrator
}) => {
  const user = await orchestrator.createUser()

  await signIn(page, user)
  await expect(page).toHaveURL('/verificar-email')

  await orchestrator.verifyEmail(user.email)
  // The page checks the verification again when the user comes back to the tab
  await page.locator('html').dispatchEvent('visibilitychange')

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'Carteira' })).toBeVisible()
})

test('signs in with a verified email', async ({ page, orchestrator }) => {
  const user = await orchestrator.createVerifiedUser()

  await signIn(page, user)

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'Carteira' })).toBeVisible()
})

test('shows an error when the password is wrong', async ({
  page,
  orchestrator
}) => {
  const user = await orchestrator.createVerifiedUser()

  await signIn(page, { ...user, password: `${user.password}-wrong` })

  await expect(
    page.getByRole('alert').filter({ hasText: 'Erro ao entrar' })
  ).toContainText('E-mail ou senha incorretos')
  await expect(page).toHaveURL('/entrar')
})

test('sends the password reset email', async ({ page, orchestrator }) => {
  const user = await orchestrator.createVerifiedUser()

  await page.goto('/redefinir-senha')
  await page.getByLabel('E-mail').fill(user.email)
  await page.getByRole('button', { name: 'Redefinir senha' }).click()

  await expect(page.getByRole('status')).toHaveText(
    'E-mail de redefinição enviado!'
  )
  const oobCodes = await orchestrator.getOobCodes(user.email)
  expect(oobCodes.map(({ requestType }) => requestType)).toContain(
    'PASSWORD_RESET'
  )
})
