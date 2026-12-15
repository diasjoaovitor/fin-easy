<script setup lang="ts">
import { storeToRefs } from 'pinia'

import FinanceManager from '@/components/blocks/finance/finance-manager.vue'
import PeriodSelect from '@/components/blocks/finance/period-select.vue'
import WalletItem from '@/components/blocks/finance/wallet-item.vue'
import { financeTypes } from '@/constants/finance'
import { useFinanceStore } from '@/stores/finance-store'

const financeStore = useFinanceStore()
const { finances, hasLoadedFinances, wallet } = storeToRefs(financeStore)
</script>

<template>
  <h1 class="mb-4">Carteira</h1>
  <PeriodSelect />
  <section>
    <h2 class="mb-4">Dados no mês</h2>
    <div class="d-flex flex-column flex-sm-row ga-4">
      <WalletItem
        :is-loading="!hasLoadedFinances"
        label="Saldo"
        :value="wallet.balance"
        icon="mdi-currency-usd"
        :color="wallet.balance >= 0 ? 'success' : 'warning'"
      />
      <WalletItem
        :is-loading="!hasLoadedFinances"
        :label="financeTypes['+'].title"
        :value="wallet.incomes"
        :icon="financeTypes['+'].icon"
        :color="financeTypes['+'].color"
      />
      <WalletItem
        :is-loading="!hasLoadedFinances"
        :label="financeTypes['-'].title"
        :value="wallet.expenses"
        :icon="financeTypes['-'].icon"
        :color="financeTypes['-'].color"
      />
    </div>
  </section>
  <FinanceManager :items="finances" :is-loading="!hasLoadedFinances" />
</template>
