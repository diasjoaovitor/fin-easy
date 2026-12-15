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
        <div class="d-flex flex-row align-center ga-4 flex-1-1 overflow-hidden">
          <v-icon :icon="getCategoryIcon(item.category)" />
          <div v-if="item.description" class="overflow-hidden">
            <p class="text-body-small text-truncate">
              {{ item.category }}
            </p>
            <p class="d-flex text-title-large font-weight-medium">
              <span class="text-truncate">{{ item.description }}</span>
              <!-- A space in the text instead of a flex gap, so screen readers read "Internet 2/12", not "Internet2/12" -->
              <span
                v-if="item.numberOfRepeats > 1"
                class="flex-shrink-0 text-pre"
                >{{ ` ${item.numberOfRepeat}/${item.numberOfRepeats}` }}</span
              >
            </p>
          </div>
          <div v-else class="overflow-hidden">
            <p class="text-title-large font-weight-medium text-truncate">
              {{ item.category }}
            </p>
          </div>
        </div>
        <div class="flex-shrink-0 text-right text-no-wrap">
          <p class="text-body-small">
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
