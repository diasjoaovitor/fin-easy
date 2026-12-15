import type { Timestamp } from 'firebase/firestore'

export type TFinanceType = '+' | '-'

export type TFrequencyType = 'YEARLY' | 'WEEKLY' | 'MONTHLY' | null

export type TFinance = {
  id: string
  type: TFinanceType
  value: number
  description?: string
  category: string
  date: string
  financeRef: string
  frequency: TFrequencyType
  numberOfRepeats: number
  numberOfRepeat: number
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type TFinanceInput = Pick<
  TFinance,
  | 'type'
  | 'value'
  | 'description'
  | 'category'
  | 'date'
  | 'frequency'
  | 'numberOfRepeats'
>

export type TWalletData = {
  balance: number
  expenses: number
  incomes: number
}

export type TCategorySummary = {
  category: string
  total: number
  percentage: number
}
