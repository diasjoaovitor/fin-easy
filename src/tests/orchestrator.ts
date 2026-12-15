import { randomUUID } from 'node:crypto'

import { fakerPT_BR as faker } from '@faker-js/faker'
import { deleteApp, getApps } from 'firebase/app'
import { applyActionCode } from 'firebase/auth'

import { expenseCategories, incomeCategories } from '@/constants/categories'
import { auth } from '@/infra/firebase-config'
import { authModel } from '@/models/auth/model'
import { financeModel } from '@/models/finance/model'
import type { TFinance, TFinanceInput } from '@/models/finance/types'
import { getCurrentDate } from '@/utils/datetime'

export type TUserData = { email: string; password: string }

type TOobCode = { email: string; requestType: string; oobCode: string }

const AUTH_EMULATOR_URL = 'http://localhost:9099'

export const createUserData = (): TUserData => ({
  // The UUID keeps the email unique across parallel tests
  email: `${randomUUID()}@${faker.internet.domainName()}`.toLowerCase(),
  password: faker.internet.password({ length: 12 })
})

export const createUser = async (
  userData: TUserData = createUserData()
): Promise<TUserData> => {
  await authModel.signUp({ ...userData, confirmPassword: userData.password })
  return userData
}

// https://firebase.google.com/docs/emulator-suite/connect_auth#rest_api
export const getOobCodes = async (email: string): Promise<TOobCode[]> => {
  const response = await fetch(
    `${AUTH_EMULATOR_URL}/emulator/v1/projects/${process.env.VITE_PROJECT_ID}/oobCodes`
  )
  const { oobCodes } = (await response.json()) as { oobCodes: TOobCode[] }
  return oobCodes.filter((oobCode) => oobCode.email === email)
}

export const verifyEmail = async (email: string): Promise<void> => {
  const oobCodes = await getOobCodes(email)
  const { oobCode } = oobCodes.find(
    ({ requestType }) => requestType === 'VERIFY_EMAIL'
  )!
  await applyActionCode(auth, oobCode)
  // firestore.rules reads the email_verified claim, which only a new ID token carries
  if (auth.currentUser?.email === email)
    await authModel.refreshEmailVerification(auth.currentUser)
}

export const createVerifiedUser = async (
  userData: TUserData = createUserData()
): Promise<TUserData> => {
  await createUser(userData)
  await verifyEmail(userData.email)
  return userData
}

export const createFinanceData = (
  finance: Partial<TFinanceInput> = {}
): TFinanceInput => {
  const type = finance.type ?? faker.helpers.arrayElement(['+', '-'] as const)
  const categories = type === '+' ? incomeCategories : expenseCategories
  return {
    type,
    category: faker.helpers.arrayElement(categories).label,
    description: faker.commerce.productName(),
    value: faker.number.float({ min: 1, max: 1000, fractionDigits: 2 }),
    date: getCurrentDate(),
    frequency: null,
    numberOfRepeats: 1,
    ...finance
  }
}

// Writes as the user signed in to the orchestrator: the last one created
export const populateDatabase = async (
  finances: TFinanceInput[]
): Promise<TFinance[]> => {
  const savedFinances = await Promise.all(
    finances.map((finance) => financeModel.create(finance))
  )
  return savedFinances.flat()
}

// Open Firebase connections would keep the Node process alive
export const disconnect = async (): Promise<void> => {
  await Promise.all(getApps().map((app) => deleteApp(app)))
}
