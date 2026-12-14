import { Timestamp } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'

import type { TCreateData } from '@/types/generics'

import type { TFinance, TFinanceType } from './types'
import { addYears, getWallet, transformToRecurringFinance } from './utils'

const createFinance = (
  data: Partial<TCreateData<TFinance>>
): TCreateData<TFinance> => ({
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
  it('creates one finance per repeat, one month apart', () => {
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

const createSavedFinance = (
  type: TFinanceType,
  value: number,
  date = '2025-01-15'
): TFinance => ({
  ...createFinance({ type, value, date, frequency: null, numberOfRepeats: 1 }),
  id: crypto.randomUUID(),
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now()
})

describe('getWallet', () => {
  it('sums incomes and expenses and returns the balance', () => {
    const wallet = getWallet([
      createSavedFinance('+', 1000),
      createSavedFinance('+', 500.5),
      createSavedFinance('-', 300),
      createSavedFinance('-', 200.25)
    ])

    expect(wallet).toEqual({
      incomes: 1500.5,
      expenses: 500.25,
      balance: 1000.25
    })
  })

  it('returns a negative balance when expenses exceed incomes', () => {
    const wallet = getWallet([
      createSavedFinance('+', 100),
      createSavedFinance('-', 250)
    ])

    expect(wallet.balance).toBe(-150)
  })

  it('returns zero for every field when there are no finances', () => {
    expect(getWallet([])).toEqual({ incomes: 0, expenses: 0, balance: 0 })
  })
})

describe('addYears', () => {
  it('extends the range to the years of the finances, through the current year', () => {
    const currentYear = new Date().getUTCFullYear()

    const years = addYears(
      [currentYear],
      [createSavedFinance('-', 100, `${currentYear - 2}-06-01`)]
    )

    expect(years).toEqual([currentYear - 2, currentYear - 1, currentYear])
  })

  it('keeps the range when the finances are inside it', () => {
    const currentYear = new Date().getUTCFullYear()

    const years = addYears(
      [currentYear - 1, currentYear],
      [createSavedFinance('+', 100, `${currentYear}-03-01`)]
    )

    expect(years).toEqual([currentYear - 1, currentYear])
  })
})
