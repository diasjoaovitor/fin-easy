import type { TFinanceModel } from '@/models'
import type { TCreateData } from '@/types'
import { getCurrentDate } from '@/utils'

export type TDefaultFinance = Omit<
  TCreateData<TFinanceModel>,
  'userRef' | 'financeRef'
>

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
