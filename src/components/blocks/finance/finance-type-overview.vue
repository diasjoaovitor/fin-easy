<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import CategorySummary from '@/components/blocks/finance/category-summary.vue'
import FinanceManager from '@/components/blocks/finance/finance-manager.vue'
import PeriodSelect from '@/components/blocks/finance/period-select.vue'
import WalletItem from '@/components/blocks/finance/wallet-item.vue'
import { financeTypes } from '@/constants/finance'
import type { TFinanceType } from '@/models/finance/types'
import { filterByType, getTotal } from '@/models/finance/utils'
import { useFinanceStore } from '@/stores/finance-store'

const { type } = defineProps<{ type: TFinanceType }>()

const financeStore = useFinanceStore()
const { finances, hasLoadedFinances } = storeToRefs(financeStore)

const typeDisplay = computed(() => financeTypes[type])
const items = computed(() => filterByType(finances.value, type))
const total = computed(() => getTotal(items.value))
</script>

<template>
  <h1 class="mb-4">{{ typeDisplay.title }}</h1>
  <PeriodSelect />
  <WalletItem
    label="Total no mês"
    :is-loading="!hasLoadedFinances"
    :value="total"
    :icon="typeDisplay.icon"
    :color="typeDisplay.color"
  />
  <section>
    <h2 class="mt-6 mb-4">Por categoria</h2>
    <CategorySummary
      :items="items"
      :color="typeDisplay.color"
      :is-loading="!hasLoadedFinances"
    />
  </section>
  <FinanceManager
    :items="items"
    :type="type"
    :is-loading="!hasLoadedFinances"
  />
</template>
