import dayjs from 'dayjs'
import { limit, orderBy, where } from 'firebase/firestore'

import { database } from '@/infra/database'
import { getUserPath } from '@/infra/firebase-config'
import type { IFinanceService } from '@/interfaces'
import type { TFinanceModel } from '@/models'
import type { TCreateData, TUpdateData } from '@/types'
import { getYearRange } from '@/utils/datetime'

const PATH = 'finances'

export class FinanceService implements IFinanceService<TFinanceModel> {
  findByPeriod = (period: string): Promise<TFinanceModel[]> =>
    database.findMany({
      path: getUserPath(PATH),
      queryConstraints: [
        where('date', '>=', `${period}-01`),
        where('date', '<=', `${period}-31`),
        orderBy('date', 'desc')
      ]
    })

  findRecurring = (financeRef: string): Promise<TFinanceModel[]> =>
    database.findMany({
      path: getUserPath(PATH),
      queryConstraints: [where('financeRef', '==', financeRef)]
    })

  // Replaces the `years` collection (D6), which took an extra write on every change
  findYears = async (): Promise<number[]> => {
    const [first, last] = await Promise.all(
      (['asc', 'desc'] as const).map((direction) =>
        database.findMany<TFinanceModel>({
          path: getUserPath(PATH),
          queryConstraints: [orderBy('date', direction), limit(1)]
        })
      )
    )
    return getYearRange(
      [...first, ...last].map(({ date }) => dayjs(date).year())
    )
  }

  create = (data: TCreateData<TFinanceModel>): Promise<TFinanceModel> =>
    database.create({ path: getUserPath(PATH), data })

  createRecurring = (
    data: TCreateData<TFinanceModel>[]
  ): Promise<TFinanceModel[]> =>
    database.createMany({ path: getUserPath(PATH), data })

  update = (data: TUpdateData<TFinanceModel>): Promise<TFinanceModel> =>
    database.update({ path: getUserPath(PATH), data })

  updateRecurring = (
    data: TUpdateData<TFinanceModel>[]
  ): Promise<TFinanceModel[]> =>
    database.updateMany({ path: getUserPath(PATH), data })

  delete = (id: string): Promise<string> =>
    database.deleteUniqueById({ path: getUserPath(PATH), id })

  deleteRecurring = (ids: string[]): Promise<string[]> =>
    database.deleteMany({ path: getUserPath(PATH), ids })
}
