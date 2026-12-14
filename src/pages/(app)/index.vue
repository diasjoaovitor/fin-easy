<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onMounted, ref } from 'vue'

import FinanceForm from '@/components/blocks/finance/finance-form.vue'
import FinanceList from '@/components/blocks/finance/finance-list.vue'
import PeriodSelect from '@/components/blocks/finance/period-select.vue'
import WalletItem from '@/components/blocks/finance/wallet-item.vue'
import ConfirmDialog from '@/components/ui/confirm-dialog.vue'
import { defaultFinance, type TDefaultFinance } from '@/constants/finance'
import type { TFinance, TFinanceInput } from '@/models/finance/types'
import { useFinanceStore } from '@/stores/finance-store'
import type { TFormMode } from '@/types/component-props'

const financeStore = useFinanceStore()
const { period, years, finances, wallet } = storeToRefs(financeStore)

const isFormOpen = ref(false)
const formMode = ref<TFormMode>('create')
const formFinance = ref<TFinance | TDefaultFinance>(defaultFinance)

const isDeleteDialogOpen = ref(false)
const financeToDelete = ref<TFinance | null>(null)

onMounted(async () => {
  await financeStore.fetchYears()
  await financeStore.fetchFinances(financeStore.period)
})

const handlePeriodChange = async (newPeriod: string) => {
  await financeStore.fetchFinances(newPeriod)
}

const handleCreateClick = () => {
  formFinance.value = defaultFinance
  formMode.value = 'create'
  isFormOpen.value = true
}

const handleFinanceSelect = (finance: TFinance) => {
  formFinance.value = finance
  formMode.value = 'update'
  isFormOpen.value = true
}

const handleFormSubmit = async (input: TFinanceInput) => {
  const isSaved =
    formMode.value === 'create'
      ? await financeStore.createFinance(input)
      : await financeStore.updateFinance({
          ...(formFinance.value as TFinance),
          ...input,
          // The recurrence can't change after the finance is created
          frequency: formFinance.value.frequency
        })
  if (isSaved) isFormOpen.value = false
}

const handleFormDelete = () => {
  financeToDelete.value = formFinance.value as TFinance
  isDeleteDialogOpen.value = true
}

const handleDeleteDialogConfirm = async () => {
  if (!financeToDelete.value) return
  const isDeleted = await financeStore.deleteFinance(financeToDelete.value)
  isDeleteDialogOpen.value = false
  if (!isDeleted) return
  financeToDelete.value = null
  isFormOpen.value = false
}
</script>

<template>
  <h1 class="mb-4">Carteira</h1>
  <PeriodSelect
    :model-value="period"
    :years="years"
    @update:model-value="handlePeriodChange"
  />
  <section>
    <h2 class="mb-4">Dados no mês</h2>
    <div class="d-flex flex-column flex-sm-row ga-4">
      <WalletItem
        label="Saldo"
        :value="wallet.balance"
        icon="mdi-currency-usd"
        :color="wallet.balance >= 0 ? 'success' : 'warning'"
      />
      <WalletItem
        label="Entradas"
        :value="wallet.incomes"
        icon="mdi-arrow-up"
        color="primary"
      />
      <WalletItem
        label="Saídas"
        :value="wallet.expenses"
        icon="mdi-arrow-down"
        color="error"
      />
    </div>
  </section>
  <section>
    <h2 class="mt-6 mb-4">Lançamentos no mês</h2>
    <FinanceList :items="finances" @select:finance="handleFinanceSelect" />
  </section>
  <div class="position-sticky bottom-0 text-right">
    <v-btn
      icon="mdi-plus"
      color="primary"
      aria-label="Novo lançamento"
      @click="handleCreateClick"
    />
  </div>
  <FinanceForm
    v-model:is-open="isFormOpen"
    :finance="formFinance"
    :mode="formMode"
    @submit="handleFormSubmit"
    @delete="handleFormDelete"
  />
  <ConfirmDialog
    v-model:is-open="isDeleteDialogOpen"
    title="Atenção"
    text="Deseja realmente excluir este lançamento?"
    @confirm="handleDeleteDialogConfirm"
  />
</template>
