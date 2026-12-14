import { Timestamp } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'

import type { TFinanceModel, TFinanceType } from '@/models'

import { getWallet } from './data'

const createFinance = (type: TFinanceType, value: number): TFinanceModel => ({
  id: crypto.randomUUID(),
  type,
  value,
  category: 'Outros',
  date: '2025-01-15',
  financeRef: 'finance-ref',
  frequency: null,
  numberOfRepeats: 1,
  numberOfRepeat: 1,
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now()
})

describe('getWallet', () => {
  it('sums incomes and expenses and returns the balance', () => {
    const wallet = getWallet([
      createFinance('+', 1000),
      createFinance('+', 500.5),
      createFinance('-', 300),
      createFinance('-', 200.25)
    ])

    expect(wallet).toEqual({
      incomes: 1500.5,
      expenses: 500.25,
      balance: 1000.25
    })
  })

  it('returns a negative balance when expenses exceed incomes', () => {
    const wallet = getWallet([createFinance('+', 100), createFinance('-', 250)])

    expect(wallet.balance).toBe(-150)
  })

  it('returns zero for every field when there are no finances', () => {
    expect(getWallet([])).toEqual({ incomes: 0, expenses: 0, balance: 0 })
  })
})
