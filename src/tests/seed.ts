import { randomUUID } from 'node:crypto'

import dayjs from 'dayjs'
import { deleteApp, getApps } from 'firebase/app'
import { createUserWithEmailAndPassword } from 'firebase/auth'

import { auth } from '@/infra/firebase-config'
import type { TFinanceModel } from '@/models'
import { FinanceService } from '@/services'
import type { TCreateData } from '@/types'
import { transformToRecurringFinance } from '@/utils/recurring-finance'

type TCredentials = { email: string; password: string }

const financeService = new FinanceService()

const createVerifiedUser = async (): Promise<TCredentials> => {
  const credentials = {
    email: `${randomUUID()}@example.com`,
    password: randomUUID()
  }
  const { user } = await createUserWithEmailAndPassword(
    auth,
    credentials.email,
    credentials.password
  )
  await fetch(
    'http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:update',
    {
      method: 'POST',
      headers: {
        Authorization: 'Bearer owner',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ localId: user.uid, emailVerified: true })
    }
  )
  // The token issued at sign-up still has email_verified: false, which firestore.rules rejects
  await user.getIdToken(true)
  return credentials
}

const createFinance = (
  finance: Pick<
    TCreateData<TFinanceModel>,
    'type' | 'value' | 'category' | 'description' | 'date'
  >
): TCreateData<TFinanceModel> => ({
  ...finance,
  financeRef: randomUUID(),
  frequency: null,
  numberOfRepeats: 1,
  numberOfRepeat: 1
})

const createRecurringFinances = (
  finance: Pick<
    TCreateData<TFinanceModel>,
    'type' | 'value' | 'category' | 'description' | 'date' | 'numberOfRepeats'
  >
): TCreateData<TFinanceModel>[] =>
  transformToRecurringFinance({
    ...createFinance(finance),
    frequency: 'MONTHLY',
    numberOfRepeats: finance.numberOfRepeats
  })

const formatDate = (date: dayjs.Dayjs): string => date.format('YYYY-MM-DD')

const populateDatabase = async (): Promise<void> => {
  const today = dayjs()
  const startOfYear = today.startOf('year')

  const salaries = createRecurringFinances({
    type: '+',
    value: 5000,
    category: 'Salário',
    description: 'Salário',
    date: formatDate(startOfYear.add(4, 'day')),
    numberOfRepeats: 12
  })
  const internetBills = createRecurringFinances({
    type: '-',
    value: 119.9,
    category: 'Serviços e Assinaturas',
    description: 'Internet',
    date: formatDate(startOfYear.add(9, 'day')),
    numberOfRepeats: 12
  })
  const finances = [
    createFinance({
      type: '-',
      value: 452.35,
      category: 'Alimentação',
      description: 'Supermercado',
      date: formatDate(today)
    }),
    createFinance({
      type: '-',
      value: 200,
      category: 'Transporte',
      description: 'Combustível',
      date: formatDate(today.startOf('month'))
    }),
    createFinance({
      type: '-',
      value: 85.9,
      category: 'Saúde',
      description: 'Farmácia',
      date: formatDate(today.subtract(1, 'month'))
    }),
    createFinance({
      type: '+',
      value: 300,
      category: 'Presente',
      description: 'Presente de aniversário',
      date: formatDate(startOfYear.subtract(15, 'day'))
    })
  ]

  await Promise.all([
    financeService.createRecurring(salaries),
    financeService.createRecurring(internetBills),
    ...finances.map((finance) => financeService.create(finance))
  ])
}

export const seed = async (): Promise<TCredentials> => {
  const credentials = await createVerifiedUser()
  await populateDatabase()
  // Open Firebase connections would keep the Node process alive
  await Promise.all(getApps().map((app) => deleteApp(app)))
  return credentials
}
