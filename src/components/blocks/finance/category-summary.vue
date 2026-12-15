<script setup lang="ts">
import { computed } from 'vue'

import type { TFinance } from '@/models/finance/types'
import { getCategoryIcon, getCategorySummary } from '@/models/finance/utils'
import { formatCurrency } from '@/utils/formatters'

const { items } = defineProps<{
  items: TFinance[]
  color: string
  isLoading?: boolean
}>()

const summary = computed(() => getCategorySummary(items))
</script>

<template>
  <v-list class="pa-2 rounded">
    <v-list-item v-if="!isLoading && summary.length === 0">
      <v-list-item-title>
        Nenhuma categoria com lançamentos no mês
      </v-list-item-title>
    </v-list-item>
    <v-list-item
      v-for="{ category, total, percentage } in summary"
      :key="category"
      :prepend-icon="getCategoryIcon(category)"
    >
      <div class="d-flex justify-space-between align-center ga-2">
        <p class="text-title-medium">{{ category }}</p>
        <p class="text-title-medium font-weight-medium text-no-wrap">
          {{ formatCurrency(total) }}
          <span class="text-body-small text-medium-emphasis">
            {{ percentage }}%
          </span>
        </p>
      </div>
      <v-progress-linear
        :model-value="percentage"
        :color="color"
        :aria-label="`${category}: ${percentage}% do total`"
        height="6"
        rounded
        class="mt-1"
      />
    </v-list-item>
  </v-list>
</template>
