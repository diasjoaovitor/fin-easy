<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useTheme } from 'vuetify'

import { navItems } from '@/constants/nav-items'
import { useAuthStore } from '@/stores/auth-store'
import { useFinanceStore } from '@/stores/finance-store'

const router = useRouter()
const theme = useTheme()
const authStore = useAuthStore()
const financeStore = useFinanceStore()

const isDrawerOpen = ref(false)

onMounted(async () => {
  await financeStore.fetchYears()
  await financeStore.fetchFinances(financeStore.period)
})

const handleThemeToggle = () => {
  void theme.toggle()
}

const handleDrawerToggle = () => {
  isDrawerOpen.value = !isDrawerOpen.value
}

const handleSignOut = async () => {
  if (!(await authStore.signOut())) return
  financeStore.reset()
  await router.push('/entrar')
}
</script>

<template>
  <v-app-bar>
    <v-app-bar-nav-icon
      variant="text"
      :icon="isDrawerOpen ? 'mdi-close' : 'mdi-menu'"
      :aria-label="isDrawerOpen ? 'Fechar menu' : 'Abrir menu'"
      @click="handleDrawerToggle"
    />
    <v-app-bar-title>FinEasy</v-app-bar-title>
    <v-btn
      :icon="
        theme.current.value.dark ? 'mdi-weather-night' : 'mdi-weather-sunny'
      "
      aria-label="Alternar tema"
      @click="handleThemeToggle"
    />
    <v-btn icon="mdi-logout" aria-label="Sair" @click="handleSignOut" />
  </v-app-bar>

  <v-navigation-drawer v-model="isDrawerOpen">
    <v-list>
      <v-list-item
        v-for="item in navItems"
        :key="item.title"
        :title="item.title"
        :to="item.to"
        :prepend-icon="item.icon"
        :slim="true"
        exact
      />
    </v-list>
  </v-navigation-drawer>

  <v-main>
    <v-container class="position-relative">
      <RouterView />
    </v-container>
  </v-main>
</template>
