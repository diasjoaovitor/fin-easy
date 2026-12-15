import dayjs from 'dayjs'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { financeModel } from '@/models/finance/model'
import type { TFinance, TFinanceInput } from '@/models/finance/types'
import { addYears, getWallet } from '@/models/finance/utils'
import { getCurrentPeriod, getCurrentYear } from '@/utils/datetime'

import { useNotificationStore } from './notification-store'

export const useFinanceStore = defineStore('finance', () => {
  const notificationStore = useNotificationStore()

  const period = ref(getCurrentPeriod())
  const years = ref([getCurrentYear()])
  const finances = ref<TFinance[]>([])
  const hasLoadedFinances = ref(false)
  const isLoading = ref(false)

  const wallet = computed(() => getWallet(finances.value))

  const loadFinances = async (newPeriod: string) => {
    finances.value = await financeModel.findByPeriod(newPeriod)
    period.value = newPeriod
  }

  const goToFinancePeriod = async (savedFinances: TFinance[], date: string) => {
    years.value = addYears(years.value, savedFinances)
    await loadFinances(dayjs(date).format('YYYY-MM'))
  }

  const fetchYears = () =>
    notificationStore.run(
      async () => {
        years.value = await financeModel.findYears()
      },
      { isLoading, errorTitle: 'Erro ao buscar os anos' }
    )

  const fetchFinances = async (newPeriod: string) => {
    const isFetched = await notificationStore.run(
      () => loadFinances(newPeriod),
      { isLoading, errorTitle: 'Erro ao buscar os lançamentos' }
    )
    // Also after a failure, so the lists show their empty state instead of staying blank
    hasLoadedFinances.value = true
    return isFetched
  }

  const createFinance = (input: TFinanceInput) =>
    notificationStore.run(
      async () => {
        const savedFinances = await financeModel.create(input)
        await goToFinancePeriod(savedFinances, savedFinances[0].date)
      },
      {
        isLoading,
        errorTitle: 'Erro ao criar o lançamento',
        successTitle: 'Lançamento criado com sucesso!'
      }
    )

  const updateFinance = (finance: TFinance) =>
    notificationStore.run(
      async () => {
        const savedFinances = await financeModel.update(finance)
        await goToFinancePeriod(savedFinances, finance.date)
      },
      {
        isLoading,
        errorTitle: 'Erro ao editar o lançamento',
        successTitle: 'Lançamento editado com sucesso!'
      }
    )

  const deleteFinance = (finance: TFinance) =>
    notificationStore.run(
      async () => {
        await financeModel.delete(finance)
        await loadFinances(period.value)
      },
      {
        isLoading,
        errorTitle: 'Erro ao excluir o lançamento',
        successTitle: 'Lançamento excluído com sucesso!'
      }
    )

  // Keeps the previous user's finances from showing up after another user signs in
  const reset = () => {
    period.value = getCurrentPeriod()
    years.value = [getCurrentYear()]
    finances.value = []
    hasLoadedFinances.value = false
  }

  return {
    period,
    years,
    finances,
    hasLoadedFinances,
    isLoading,
    wallet,
    fetchYears,
    fetchFinances,
    createFinance,
    updateFinance,
    deleteFinance,
    reset
  }
})
