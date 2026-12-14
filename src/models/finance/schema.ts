import { RECURRING_LABELS } from '@/constants/recurring-options'
import { requiredString, z } from '@/infra/zod'

import type { TFinanceInput } from './types'

const type = z.enum(['+', '-'], {
  error: 'Tipo de lançamento deve ser "+" ou "-"'
})

export const financeFormSchema = z.object({
  type,
  description: z.string().optional(),
  value: requiredString('Valor é obrigatório').refine(
    (value) => Number.parseInt(value.replaceAll(/\D/g, '')) > 0,
    'Valor deve ser maior que zero'
  ),
  date: requiredString('Data é obrigatória').refine(
    (value) => !Number.isNaN(Date.parse(value)),
    'Data inválida'
  ),
  category: requiredString('Categoria é obrigatória'),
  frequency: z.enum(RECURRING_LABELS, {
    error: 'Frequência inválida'
  }),
  // VTextField with type="number" emits strings
  numberOfRepeats: z.coerce
    .number({ error: 'Número de repetições é obrigatório' })
    .int('Número de repetições deve ser inteiro')
    .min(1, 'Número de repetições deve ser maior que zero')
})

export type TFinanceFormData = z.output<typeof financeFormSchema>

export const financeInputSchema = z.object({
  type,
  description: z.string().optional(),
  value: z.number().positive('Valor deve ser maior que zero'),
  date: z.iso.date('Data inválida'),
  category: requiredString('Categoria é obrigatória'),
  frequency: z
    .enum(['WEEKLY', 'MONTHLY', 'YEARLY'], { error: 'Frequência inválida' })
    .nullable(),
  numberOfRepeats: z
    .int('Número de repetições deve ser inteiro')
    .min(1, 'Número de repetições deve ser maior que zero')
}) satisfies z.ZodType<TFinanceInput>
