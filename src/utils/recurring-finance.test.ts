import { describe, expect, it } from 'vitest'

import type { TFinanceModel } from '@/models'
import type { TCreateData } from '@/types'

import { transformToRecurringFinance } from './recurring-finance'

const createFinance = (
  data: Partial<TCreateData<TFinanceModel>>
): TCreateData<TFinanceModel> => ({
  userRef: 'user-id',
  type: '-',
  value: 100,
  description: 'Aluguel',
  category: 'Moradia',
  date: '2025-01-15',
  financeRef: 'finance-ref',
  frequency: 'MONTHLY',
  numberOfRepeats: 3,
  numberOfRepeat: 1,
  ...data
})

describe('transformToRecurringFinance', () => {
  it('creates one finance per recurrence, one month apart', () => {
    const finances = transformToRecurringFinance(createFinance({}))

    expect(finances.map(({ date }) => date)).toEqual([
      '2025-01-15',
      '2025-02-15',
      '2025-03-15'
    ])
  })

  it('creates finances one week apart', () => {
    const finances = transformToRecurringFinance(
      createFinance({ frequency: 'WEEKLY', date: '2025-12-24' })
    )

    expect(finances.map(({ date }) => date)).toEqual([
      '2025-12-24',
      '2025-12-31',
      '2026-01-07'
    ])
  })

  it('creates finances one year apart', () => {
    const finances = transformToRecurringFinance(
      createFinance({ frequency: 'YEARLY', numberOfRepeats: 2 })
    )

    expect(finances.map(({ date }) => date)).toEqual([
      '2025-01-15',
      '2026-01-15'
    ])
  })

  it('keeps the finance fields and numbers each repeat from the first one', () => {
    const finance = createFinance({ numberOfRepeat: 2 })

    const finances = transformToRecurringFinance(finance)

    expect(finances).toEqual([
      { ...finance, date: '2025-01-15', numberOfRepeat: 2 },
      { ...finance, date: '2025-02-15', numberOfRepeat: 3 },
      { ...finance, date: '2025-03-15', numberOfRepeat: 4 }
    ])
  })

  it('creates a single finance when the recurrence has one repeat', () => {
    const finances = transformToRecurringFinance(
      createFinance({ numberOfRepeats: 1 })
    )

    expect(finances).toHaveLength(1)
    expect(finances[0].date).toBe('2025-01-15')
  })
})
