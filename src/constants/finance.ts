import type { TFinance, TFinanceType } from '@/models/finance/types'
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

type TFinanceTypeData = {
  label: string
  title: string
  icon: string
  color: string
}

export const financeTypes: Record<TFinanceType, TFinanceTypeData> = {
  '+': {
    label: 'Entrada',
    title: 'Entradas',
    icon: 'mdi-arrow-up',
    color: 'primary'
  },
  '-': {
    label: 'Saída',
    title: 'Saídas',
    icon: 'mdi-arrow-down',
    color: 'error'
  }
}
