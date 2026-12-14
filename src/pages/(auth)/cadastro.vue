<script setup lang="ts">
import { useRouter } from 'vue-router'

import AuthForm from '@/components/blocks/auth/auth-form.vue'
import { signUpFields } from '@/constants/sign-up-fields'
import { signUpSchema } from '@/models/auth/schema'
import type { TSignUpInput } from '@/models/auth/types'
import { useAuthStore } from '@/stores/auth-store'

const router = useRouter()
const authStore = useAuthStore()

const onSubmit = async (input: TSignUpInput) => {
  if (await authStore.signUp(input)) await router.push('/verificar-email')
}
</script>

<template>
  <AuthForm
    title="Criar conta"
    :fields="signUpFields"
    :schema="signUpSchema"
    @submit="onSubmit"
  >
    <RouterLink to="/entrar" class="mb-1 text-center d-block">
      Já tenho uma conta
    </RouterLink>
  </AuthForm>
</template>
