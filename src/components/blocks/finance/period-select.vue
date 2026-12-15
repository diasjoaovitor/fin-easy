<script setup lang="ts">
import dayjs from 'dayjs'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { months } from '@/constants/months'
import { useFinanceStore } from '@/stores/finance-store'
import { getPeriod } from '@/utils/datetime'

const financeStore = useFinanceStore()
const { period, years } = storeToRefs(financeStore)

const handlePeriodChange = async (newPeriod: string) => {
  await financeStore.fetchFinances(newPeriod)
}

const month = computed({
  get: () => months[dayjs(period.value).month()],
  set: (newMonth: string) => {
    void handlePeriodChange(
      getPeriod({ month: newMonth, year: year.value, months })
    )
  }
})

const year = computed({
  get: () => dayjs(period.value).year(),
  set: (newYear: number) => {
    void handlePeriodChange(
      getPeriod({ month: month.value, year: newYear, months })
    )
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
