import { describe, expect, it } from 'vitest'

import { financeFormSchema } from './schema'

const input = {
  type: '-',
  description: 'Aluguel',
  value: '1.500,00',
  date: '2025-01-15',
  category: 'Moradia',
  frequency: null,
  numberOfRepeats: '1'
}

const getIssueMessages = (data: unknown): string[] => {
  const result = financeFormSchema.safeParse(data)
  return result.success ? [] : result.error.issues.map(({ message }) => message)
}

describe('financeFormSchema', () => {
  it('accepts a valid finance', () => {
    expect(financeFormSchema.safeParse(input).success).toBe(true)
  })

  it('rejects a value of zero', () => {
    expect(getIssueMessages({ ...input, value: '0,00' })).toEqual([
      'Valor deve ser maior que zero'
    ])
  })

  it('accepts the smallest value above zero', () => {
    expect(getIssueMessages({ ...input, value: '0,01' })).toEqual([])
  })

  it('accepts a recurring frequency', () => {
    expect(getIssueMessages({ ...input, frequency: 'MONTHLY' })).toEqual([])
  })

  it('rejects the label of a frequency', () => {
    expect(getIssueMessages({ ...input, frequency: 'Mensal' })).toEqual([
      'Frequência inválida'
    ])
  })

  it('rejects a string that is not a date', () => {
    expect(getIssueMessages({ ...input, date: 'amanhã' })).toEqual([
      'Data inválida'
    ])
  })
})
