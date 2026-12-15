import { Timestamp } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'

import type { TCreateData } from '@/types/generics'

import type { TFinance, TFinanceType } from './types'
import {
  addYears,
  filterByType,
  getCategorySummary,
  getTotal,
  getWallet,
  transformToRecurringFinance
} from './utils'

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
  date = '2025-01-15',
  category = 'Moradia'
): TFinance => ({
  ...createFinance({
    type,
    value,
    date,
    category,
    frequency: null,
    numberOfRepeats: 1
  }),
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

describe('filterByType', () => {
  it('keeps only the finances of the given type', () => {
    const income = createSavedFinance('+', 100)
    const expense = createSavedFinance('-', 50)

    expect(filterByType([income, expense], '+')).toEqual([income])
    expect(filterByType([income, expense], '-')).toEqual([expense])
  })
})

describe('getTotal', () => {
  it('sums the values of the finances', () => {
    expect(
      getTotal([createSavedFinance('-', 100.5), createSavedFinance('-', 50.25)])
    ).toBe(150.75)
  })

  it('returns zero when there are no finances', () => {
    expect(getTotal([])).toBe(0)
  })
})

describe('getCategorySummary', () => {
  it('sums the finances of each category and sorts them by total', () => {
    const summary = getCategorySummary([
      createSavedFinance('-', 100, '2025-01-10', 'Lazer'),
      createSavedFinance('-', 250, '2025-01-11', 'Alimentação'),
      createSavedFinance('-', 50, '2025-01-12', 'Lazer'),
      createSavedFinance('-', 100, '2025-01-13', 'Saúde')
    ])

    expect(summary).toEqual([
      { category: 'Alimentação', total: 250, percentage: 50 },
      { category: 'Lazer', total: 150, percentage: 30 },
      { category: 'Saúde', total: 100, percentage: 20 }
    ])
  })

  it('sorts the categories with the same total alphabetically', () => {
    const summary = getCategorySummary([
      createSavedFinance('-', 100, '2025-01-10', 'Transporte'),
      createSavedFinance('-', 100, '2025-01-11', 'Educação')
    ])

    expect(summary.map(({ category }) => category)).toEqual([
      'Educação',
      'Transporte'
    ])
  })

  it('rounds the percentage to a whole number', () => {
    const summary = getCategorySummary([
      createSavedFinance('-', 1, '2025-01-10', 'Lazer'),
      createSavedFinance('-', 2, '2025-01-11', 'Saúde')
    ])

    expect(summary.map(({ percentage }) => percentage)).toEqual([67, 33])
  })

  it('returns an empty list when there are no finances', () => {
    expect(getCategorySummary([])).toEqual([])
  })
})
