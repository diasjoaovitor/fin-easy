<script setup lang="ts">
import { computed } from 'vue'

import { formatCurrency } from '@/utils/formatters'

const { color } = defineProps<{
  label: string
  value: number
  icon: string
  color: string
  isLoading?: boolean
}>()

const style = computed(
  () => `border-color: rgb(var(--v-theme-${color})) !important`
)
</script>

<template>
  <v-card
    class="d-flex justify-space-between align-center border-lg flex-fill"
    :style="style"
  >
    <div>
      <v-card-title
        class="text-body-large pb-0 text-medium-emphasis font-weight-regular"
      >
        {{ label }}
      </v-card-title>
      <v-card-text class="text-headline-large">
        <v-skeleton-loader
          :loading="isLoading"
          type="heading"
          color="transparent"
        >
          {{ formatCurrency(value) }}
        </v-skeleton-loader>
      </v-card-text>
    </div>
    <v-icon :icon="icon" class="text-display-large text-medium-emphasis" />
  </v-card>
</template>
