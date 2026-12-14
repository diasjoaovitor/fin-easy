<script setup lang="ts">
import { ref, watch } from 'vue'

import { formatCurrency } from '@/utils/formatters'

const { color } = defineProps<{
  label: string
  value: number
  icon: string
  color: string
}>()

const style = ref(`border-color: rgb(var(--v-theme-${color})) !important`)

watch(
  () => color,
  (newColor) => {
    style.value = `border-color: rgb(var(--v-theme-${newColor})) !important`
  }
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
        {{ formatCurrency(value) }}
      </v-card-text>
    </div>
    <v-icon :icon="icon" class="text-display-large text-medium-emphasis" />
  </v-card>
</template>
