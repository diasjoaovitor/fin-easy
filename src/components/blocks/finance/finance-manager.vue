<script setup lang="ts">
import { ref } from 'vue'

import FinanceForm from '@/components/blocks/finance/finance-form.vue'
import FinanceList from '@/components/blocks/finance/finance-list.vue'
import ConfirmDialog from '@/components/ui/confirm-dialog.vue'
import { defaultFinance, type TDefaultFinance } from '@/constants/finance'
import type {
  TFinance,
  TFinanceInput,
  TFinanceType
} from '@/models/finance/types'
import { useFinanceStore } from '@/stores/finance-store'
import type { TFormMode } from '@/types/component-props'

const { type = defaultFinance.type } = defineProps<{
  items: TFinance[]
  type?: TFinanceType
  isLoading?: boolean
}>()

const financeStore = useFinanceStore()

const isFormOpen = ref(false)
const formMode = ref<TFormMode>('create')
const formFinance = ref<TFinance | TDefaultFinance>(defaultFinance)

const isDeleteDialogOpen = ref(false)
const financeToDelete = ref<TFinance | null>(null)

const handleCreateButtonClick = () => {
  formFinance.value = { ...defaultFinance, type }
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
  <section>
    <h2 class="mt-6 mb-4">Lançamentos no mês</h2>
    <FinanceList
      :items="items"
      :is-loading="isLoading"
      @select:finance="handleFinanceSelect"
    />
  </section>
  <div class="position-sticky bottom-0 pb-4 text-right pointer-events-none">
    <v-btn
      icon="mdi-plus"
      color="primary"
      class="pointer-events-auto"
      aria-label="Novo lançamento"
      @click="handleCreateButtonClick"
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
