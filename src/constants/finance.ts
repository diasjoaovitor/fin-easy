import type { TFinance } from '@/models/finance/types'
import type { TCreateData } from '@/types/generics'
import { getCurrentDate } from '@/utils/datetime'

export type TDefaultFinance = Omit<TCreateData<TFinance>, 'financeRef'>

export const defaultFinance: TDefaultFinance = {
  type: '-',
  description: '',
  category: 'Outros',
  value: 0,
  date: getCurrentDate(),
  frequency: null,
  numberOfRepeats: 1,
  numberOfRepeat: 1
}
