import dayjs from 'dayjs'

import { RECURRING_LABELS } from '@/constants/recurring-options'

import { requiredString, z } from './zod'

export const financeSchema = z.object({
  type: z.enum(['+', '-'], {
    error: 'Tipo de lançamento deve ser "+" ou "-"'
  }),
  description: z.string().optional(),
  value: requiredString('Valor é obrigatório').refine(
    (value) => Number.parseInt(value.replaceAll(/\D/g, '')) > 0,
    'Valor deve ser maior que zero'
  ),
  // VDateInput emits a Date before FinanceForm's watcher formats it
  date: z.preprocess(
    (value) =>
      value instanceof Date ? dayjs(value).format('YYYY-MM-DD') : value,
    requiredString('Data é obrigatória').refine(
      (value) => !Number.isNaN(Date.parse(value)),
      'Data inválida'
    )
  ),
  category: requiredString('Categoria é obrigatória'),
  frequency: z.enum(RECURRING_LABELS, {
    error: 'Frequência inválida'
  }),
  // VTextField with type="number" emits strings
  numberOfRepeats: z.coerce
    .number({ error: 'Número de repetições é obrigatório' })
    .min(1, 'Número de repetições deve ser maior que zero')
})

export type TFinanceFormData = z.output<typeof financeSchema>
