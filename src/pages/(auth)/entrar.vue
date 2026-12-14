<script setup lang="ts">
import { useRouter } from 'vue-router'

import AuthForm from '@/components/blocks/auth/auth-form.vue'
import { signInFields } from '@/constants/sign-in-fields'
import { signInSchema } from '@/models/auth/schema'
import type { TSignInInput } from '@/models/auth/types'
import { useAuthStore } from '@/stores/auth-store'

const router = useRouter()
const authStore = useAuthStore()

// The guard sends a user whose email isn't verified yet to /verificar-email
const onSubmit = async (input: TSignInInput) => {
  if (await authStore.signIn(input)) await router.push('/')
}
</script>

<template>
  <AuthForm
    title="Entrar"
    :fields="signInFields"
    :schema="signInSchema"
    @submit="onSubmit"
  >
    <RouterLink to="/cadastro" class="mb-1 text-center d-block">
      Não tenho uma conta
    </RouterLink>
    <RouterLink to="/redefinir-senha" class="text-center d-block">
      Esqueci a senha
    </RouterLink>
  </AuthForm>
</template>
