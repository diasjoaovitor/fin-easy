<script setup lang="ts">
import { months } from '@/constants/months'

defineProps<{
  year: number
  years: number[]
  month: string
  handleMonthChange: (month: string) => void
  handleYearChange: (year: number) => void
}>()
</script>

<template>
  <div class="d-flex ga-4 justify-center">
    <v-select
      :model-value="month"
      :items="months"
      variant="outlined"
      max-width="fit-content"
      @update:model-value="handleMonthChange"
    />
    <v-select
      :model-value="year"
      :items="years"
      variant="outlined"
      max-width="fit-content"
      @update:model-value="handleYearChange"
    />
  </div>
</template>
