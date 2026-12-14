<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import AppAlert from '@/components/ui/app-alert.vue'
import AppLoader from '@/components/ui/app-loader.vue'
import { useAuthStore } from '@/stores/auth-store'
import { useFinanceStore } from '@/stores/finance-store'
import { useNotificationStore } from '@/stores/notification-store'

const authStore = useAuthStore()
const financeStore = useFinanceStore()
const notificationStore = useNotificationStore()
const { notification } = storeToRefs(notificationStore)

const isLoading = computed(() => authStore.isLoading || financeStore.isLoading)

const handleAlertClose = (isOpen: boolean) => {
  if (!isOpen) notificationStore.close()
}
</script>

<template>
  <v-app>
    <RouterView />
    <AppLoader :is-loading="isLoading" />
    <AppAlert
      :is-open="notification.isOpen"
      :type="notification.type"
      :title="notification.title"
      :text="notification.text"
      @update:is-open="handleAlertClose"
    />
  </v-app>
</template>
