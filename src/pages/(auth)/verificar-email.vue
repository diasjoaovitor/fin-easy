<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth-store'

definePage({ meta: { access: 'unverified' } })

const router = useRouter()
const authStore = useAuthStore()
const { user } = storeToRefs(authStore)

const isChecking = ref(false)

const checkEmailVerification = async () => {
  if (isChecking.value || document.visibilityState !== 'visible') return
  isChecking.value = true
  try {
    if (await authStore.refreshEmailVerification()) await router.push('/')
  } finally {
    isChecking.value = false
  }
}

const handleVisibilityChange = () => {
  void checkEmailVerification()
}

onMounted(async () => {
  document.addEventListener('visibilitychange', handleVisibilityChange)
  await checkEmailVerification()
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

const handleResendClick = async () => {
  await authStore.resendEmailVerification()
}
</script>

<template>
  <v-card>
    <v-card-title tag="h1">
      <v-icon class="mr-2">mdi-email</v-icon>
      Verificar e-mail
    </v-card-title>
    <v-card-text>
      <p>
        Enviamos um e-mail de verificação para o endereço
        <strong>{{ user?.email }}</strong
        >. Por favor, verifique sua caixa de entrada e clique no link de
        verificação.
      </p>
      <p class="my-2">
        Caso não tenha encontrado o e-mail, verifique a caixa de spam ou clique
        no botão abaixo para reenviar o e-mail de verificação.
      </p>
      <v-btn block color="primary" class="mt-4" @click="handleResendClick">
        Reenviar e-mail de verificação
      </v-btn>
    </v-card-text>
  </v-card>
  <v-btn to="/entrar" variant="text" color="primary" class="mt-4">
    Entrar com outra conta
  </v-btn>
</template>
