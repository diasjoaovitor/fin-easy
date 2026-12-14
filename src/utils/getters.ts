import type { TFinanceType } from '@/models/finance/types'

export const getButtonColor = (type: TFinanceType): 'error' | 'primary' =>
  type === '-' ? 'error' : 'primary'
