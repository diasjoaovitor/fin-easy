import dayjs from 'dayjs'

import type { TFinanceInput } from '@/models/finance/types'

import {
  createVerifiedUser,
  disconnect,
  populateDatabase,
  type TUserData
} from './orchestrator'

const createFinance = (
  finance: Omit<TFinanceInput, 'frequency' | 'numberOfRepeats'>
): TFinanceInput => ({ ...finance, frequency: null, numberOfRepeats: 1 })

const createRecurringFinance = (
  finance: Omit<TFinanceInput, 'frequency'>
): TFinanceInput => ({ ...finance, frequency: 'MONTHLY' })

const formatDate = (date: dayjs.Dayjs): string => date.format('YYYY-MM-DD')

const createFinances = (): TFinanceInput[] => {
  const today = dayjs()
  const startOfYear = today.startOf('year')

  const salaries = createRecurringFinance({
    type: '+',
    value: 5000,
    category: 'Salário',
    description: 'Salário',
    date: formatDate(startOfYear.add(4, 'day')),
    numberOfRepeats: 12
  })
  const internetBills = createRecurringFinance({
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

  return [salaries, internetBills, ...finances]
}

export const seed = async (): Promise<TUserData> => {
  const credentials = await createVerifiedUser()
  await populateDatabase(createFinances())
  await disconnect()
  return credentials
}
