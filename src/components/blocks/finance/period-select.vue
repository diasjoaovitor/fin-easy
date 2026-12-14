<script setup lang="ts">
import dayjs from 'dayjs'
import { computed } from 'vue'

import { months } from '@/constants/months'
import { getPeriod } from '@/utils/datetime'

defineProps<{ years: number[] }>()

const period = defineModel<string>({ required: true })

const month = computed({
  get: () => months[dayjs(period.value).month()],
  set: (newMonth: string) => {
    period.value = getPeriod({ month: newMonth, year: year.value, months })
  }
})

const year = computed({
  get: () => dayjs(period.value).year(),
  set: (newYear: number) => {
    period.value = getPeriod({ month: month.value, year: newYear, months })
  }
})
</script>

<template>
  <div class="d-flex ga-4 justify-center">
    <v-select
      v-model="month"
      :items="months"
      label="Mês"
      variant="outlined"
      max-width="fit-content"
    />
    <v-select
      v-model="year"
      :items="years"
      label="Ano"
      variant="outlined"
      max-width="fit-content"
    />
  </div>
</template>
