import type { TCreateData, TUpdateData } from '@/types'

export interface IFinanceService<T> {
  findByPeriod: (period: string, userRef: string) => Promise<T[]>
  findRecurring: (financeRef: string) => Promise<T[]>
  create: (data: TCreateData<T>) => Promise<void>
  createRecurring: (data: TCreateData<T>[]) => Promise<void>
  update: (data: TUpdateData<T>) => Promise<void>
  updateRecurring: (data: TUpdateData<T>[]) => Promise<void>
  delete: (id: string) => Promise<void>
  deleteRecurring: (ids: string[]) => Promise<void>
}
