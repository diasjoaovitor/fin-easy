<script setup lang="ts">
import dayjs from 'dayjs'

import { financeTypes } from '@/constants/finance'
import type { TFinance } from '@/models/finance/types'
import { getCategoryIcon } from '@/models/finance/utils'
import { formatCurrency } from '@/utils/formatters'

defineProps<{ items: TFinance[]; isLoading?: boolean }>()

const emit = defineEmits<{ 'select:finance': [finance: TFinance] }>()
</script>

<template>
  <v-list class="pa-2 rounded d-flex flex-column ga-2">
    <v-list-item v-if="!isLoading && items.length === 0">
      <v-list-item-title> Nenhum lançamento encontrado </v-list-item-title>
    </v-list-item>
    <v-list-item
      v-for="item in items"
      :key="item.id"
      class="border-lg border-opacity-100 rounded"
      :class="`border-${financeTypes[item.type].color}`"
      @click="emit('select:finance', item)"
    >
      <div class="d-flex flex-row justify-space-between align-center ga-2">
        <div class="d-flex flex-row align-center ga-4">
          <v-icon :icon="getCategoryIcon(item.category)" />
          <div v-if="item.description">
            <p class="text-body-small">
              {{ item.category }}
            </p>
            <p class="text-title-large font-weight-medium">
              {{ item.description }}
              <span v-if="item.numberOfRepeats > 1">{{
                `${item.numberOfRepeat}/${item.numberOfRepeats}`
              }}</span>
            </p>
          </div>
          <div v-else>
            <p class="text-title-large font-weight-medium">
              {{ item.category }}
            </p>
          </div>
        </div>
        <div>
          <p class="text-body-small text-right">
            {{ dayjs(item.date).format('DD/MM/YYYY') }}
          </p>
          <p class="text-title-large font-weight-medium">
            {{ formatCurrency(item.value) }}
          </p>
        </div>
      </div>
    </v-list-item>
  </v-list>
</template>

<style scoped lang="scss">
@media screen and (min-width: 800px) {
  .v-list {
    display: grid !important;
    grid-template-columns: 1fr 1fr;
  }
}
</style>
