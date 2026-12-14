import type { TCreateData, TUpdateData } from '@/types'

export interface IFinanceService<T> {
  findByPeriod: (period: string) => Promise<T[]>
  findRecurring: (financeRef: string) => Promise<T[]>
  findYears: () => Promise<number[]>
  create: (data: TCreateData<T>) => Promise<T>
  createRecurring: (data: TCreateData<T>[]) => Promise<T[]>
  update: (data: TUpdateData<T>) => Promise<T>
  updateRecurring: (data: TUpdateData<T>[]) => Promise<T[]>
  delete: (id: string) => Promise<string>
  deleteRecurring: (ids: string[]) => Promise<string[]>
}
