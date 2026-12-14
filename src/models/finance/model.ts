import dayjs from 'dayjs'

import { database, limit, orderBy, where } from '@/infra/database'
import { getUserPath } from '@/infra/firebase-config'
import type { TCreateData } from '@/types/generics'
import { getYearRange } from '@/utils/datetime'

import { financeInputSchema } from './schema'
import type { TFinance, TFinanceInput } from './types'
import { transformToRecurringFinance } from './utils'

const PATH = 'finances'

const findByPeriod = (period: string): Promise<TFinance[]> =>
  database.findMany({
    path: getUserPath(PATH),
    queryConstraints: [
      where('date', '>=', `${period}-01`),
      where('date', '<=', `${period}-31`),
      orderBy('date', 'desc')
    ]
  })

const findRecurrence = (financeRef: string): Promise<TFinance[]> =>
  database.findMany({
    path: getUserPath(PATH),
    queryConstraints: [where('financeRef', '==', financeRef)]
  })

// Replaces the `years` collection (D6), which took an extra write on every change
const findYears = async (): Promise<number[]> => {
  const [first, last] = await Promise.all(
    (['asc', 'desc'] as const).map((direction) =>
      database.findMany<TFinance>({
        path: getUserPath(PATH),
        queryConstraints: [orderBy('date', direction), limit(1)]
      })
    )
  )
  return getYearRange([...first, ...last].map(({ date }) => dayjs(date).year()))
}

const create = async (input: TFinanceInput): Promise<TFinance[]> => {
  const finance = financeInputSchema.parse(input)
  const data: TCreateData<TFinance> = {
    ...finance,
    numberOfRepeats: finance.frequency === null ? 1 : finance.numberOfRepeats,
    financeRef: crypto.randomUUID(),
    numberOfRepeat: 1
  }

  if (data.frequency === null)
    return [await database.create<TFinance>({ path: getUserPath(PATH), data })]

  return database.createMany<TFinance>({
    path: getUserPath(PATH),
    data: transformToRecurringFinance(data)
  })
}

// A recurring finance only changes the fields its whole recurrence shares: each one keeps its date
const update = async (finance: TFinance): Promise<TFinance[]> => {
  const { type, value, description, category } =
    financeInputSchema.parse(finance)

  if (finance.frequency === null)
    return [
      await database.update<TFinance>({
        path: getUserPath(PATH),
        data: finance
      })
    ]

  const finances = await findRecurrence(finance.financeRef)
  return database.updateMany<TFinance>({
    path: getUserPath(PATH),
    data: finances.map((recurringFinance) => ({
      ...recurringFinance,
      type,
      value,
      description,
      category
    }))
  })
}

const deleteFinance = async (finance: TFinance): Promise<string[]> => {
  if (finance.frequency === null)
    return [
      await database.deleteUniqueById({
        path: getUserPath(PATH),
        id: finance.id
      })
    ]

  const finances = await findRecurrence(finance.financeRef)
  return database.deleteMany({
    path: getUserPath(PATH),
    ids: finances.map(({ id }) => id)
  })
}

export const financeModel = {
  findByPeriod,
  findYears,
  create,
  update,
  delete: deleteFinance
}
