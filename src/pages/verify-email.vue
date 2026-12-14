<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { auth } from '@/infra/firebase-config'
import { useAppStore } from '@/stores/app'

const store = useAppStore()
const router = useRouter()

const email = ref<string | null>(null)
const isChecking = ref(false)

const checkEmailVerification = async () => {
  const user = auth.currentUser
  if (!user || isChecking.value || document.visibilityState !== 'visible')
    return
  isChecking.value = true
  try {
    if (await store.refreshEmailVerification(user)) await router.push('/')
  } finally {
    isChecking.value = false
  }
}

const handleVisibilityChange = () => {
  void checkEmailVerification()
}

onMounted(async () => {
  document.addEventListener('visibilitychange', handleVisibilityChange)
  // On a reload, Firebase restores the session after the page mounts
  await auth.authStateReady()
  email.value = auth.currentUser?.email ?? null
  await checkEmailVerification()
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

const resend = async () => {
  const user = auth.currentUser
  if (!user) return
  await store.resendEmailVerification(user)
}
</script>

<template>
  <v-card>
    <v-card-title>
      <v-icon class="mr-2">mdi-email</v-icon>
      Verificar email
    </v-card-title>
    <v-card-text>
      <p>
        Enviamos um email de verificação para o endereço
        <strong>
          {{ email }}
        </strong>
        . Por favor, verifique sua caixa de entrada e clique no link de
        verificação.
      </p>
      <p class="my-2">
        Caso não tenha encontrado o email, verifique a caixa de spam ou clique
        no botão abaixo para reenviar o email de verificação.
      </p>
      <v-btn block color="primary" class="mt-4" @click="resend">
        Reenviar email de verificação
      </v-btn>
    </v-card-text>
  </v-card>
  <RouterLink to="/signin" class="mt-4 text-center">
    Voltar para a tela de login
  </RouterLink>
</template>
