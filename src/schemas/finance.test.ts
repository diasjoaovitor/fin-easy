import { describe, expect, it } from 'vitest'

import { financeSchema } from './finance'

const input = {
  type: '-',
  description: 'Aluguel',
  value: '1.500,00',
  date: '2025-01-15',
  category: 'Moradia',
  frequency: 'Não repetir',
  numberOfRepeats: '1'
}

const getIssueMessages = (data: unknown): string[] => {
  const result = financeSchema.safeParse(data)
  return result.success ? [] : result.error.issues.map(({ message }) => message)
}

describe('financeSchema', () => {
  it('accepts a valid finance', () => {
    expect(financeSchema.safeParse(input).success).toBe(true)
  })

  it('rejects a value of zero', () => {
    expect(getIssueMessages({ ...input, value: '0,00' })).toEqual([
      'Valor deve ser maior que zero'
    ])
  })

  it('accepts the smallest value above zero', () => {
    expect(getIssueMessages({ ...input, value: '0,01' })).toEqual([])
  })

  it('converts a Date to a YYYY-MM-DD string', () => {
    const finance = financeSchema.parse({
      ...input,
      date: new Date(2025, 0, 15)
    })

    expect(finance.date).toBe('2025-01-15')
  })

  it('rejects a string that is not a date', () => {
    expect(getIssueMessages({ ...input, date: 'amanhã' })).toEqual([
      'Data inválida'
    ])
  })
})
