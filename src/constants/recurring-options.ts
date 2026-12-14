import type { TFrequencyType } from '@/models/finance/types'

export const RECURRING_LABELS = [
  'Não repetir',
  'Semanal',
  'Mensal',
  'Anual'
] as const

type TRecurringLabel = (typeof RECURRING_LABELS)[number]

type TRecurringOption = {
  label: TRecurringLabel
  value: TFrequencyType | null
}

export const recurringOptions: TRecurringOption[] = [
  { label: 'Não repetir', value: null },
  { label: 'Semanal', value: 'WEEKLY' },
  { label: 'Mensal', value: 'MONTHLY' },
  { label: 'Anual', value: 'YEARLY' }
]
