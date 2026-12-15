import { FirebaseError } from 'firebase/app'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { financeModel } from '@/models/finance/model'
import type { TFinanceInput } from '@/models/finance/types'

import { useFinanceStore } from './finance-store'
import { useNotificationStore } from './notification-store'

vi.mock('@/infra/firebase-config', () => ({
  getUserPath: (path: string) => `users/user-id/${path}`
}))

const input: TFinanceInput = {
  type: '-',
  value: 100,
  description: 'Aluguel',
  category: 'Moradia',
  date: '2025-01-15',
  frequency: null,
  numberOfRepeats: 1
}

describe('useFinanceStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('shows an error and keeps the finances when creating one fails', async () => {
    vi.spyOn(financeModel, 'create').mockRejectedValueOnce(
      new FirebaseError('unavailable', 'offline')
    )
    const financeStore = useFinanceStore()
    const notificationStore = useNotificationStore()

    const isSaved = await financeStore.createFinance(input)

    expect(isSaved).toBe(false)
    expect(financeStore.finances).toEqual([])
    expect(financeStore.isLoading).toBe(false)
    expect(notificationStore.notification).toMatchObject({
      isOpen: true,
      type: 'error',
      title: 'Erro ao criar o lançamento'
    })
  })

  it('keeps the period when fetching its finances fails', async () => {
    vi.spyOn(financeModel, 'findByPeriod').mockRejectedValueOnce(
      new FirebaseError('unavailable', 'offline')
    )
    const financeStore = useFinanceStore()
    const { period } = financeStore

    const isFetched = await financeStore.fetchFinances('2020-01')

    expect(isFetched).toBe(false)
    expect(financeStore.period).toBe(period)
    expect(useNotificationStore().notification).toMatchObject({
      type: 'error',
      title: 'Erro ao buscar os lançamentos'
    })
  })

  it('marks the finances as loaded even when fetching them fails', async () => {
    vi.spyOn(financeModel, 'findByPeriod').mockRejectedValueOnce(
      new FirebaseError('unavailable', 'offline')
    )
    const financeStore = useFinanceStore()

    expect(financeStore.hasLoadedFinances).toBe(false)

    await financeStore.fetchFinances('2020-01')

    expect(financeStore.hasLoadedFinances).toBe(true)
  })
})
