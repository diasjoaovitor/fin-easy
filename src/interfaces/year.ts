import type { TCreateData } from '@/types'

export interface IYearService<T> {
  find: (userRef: string) => Promise<T>
  create: (data: TCreateData<T>) => Promise<void>
  update: (data: T) => Promise<void>
}
