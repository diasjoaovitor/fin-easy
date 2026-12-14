import type { Timestamp } from 'firebase/firestore'

export type TFinanceType = '+' | '-'

export type TFrequencyType = 'YEARLY' | 'WEEKLY' | 'MONTHLY' | null

export type TFinanceModel = {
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
