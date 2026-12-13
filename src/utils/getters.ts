import type { TFinanceType } from '@/models'

export const getButtonColor = (type: TFinanceType): 'error' | 'primary' =>
  type === '-' ? 'error' : 'primary'
