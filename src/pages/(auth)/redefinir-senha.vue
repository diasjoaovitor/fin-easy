<script setup lang="ts">
import AuthForm from '@/components/blocks/auth/auth-form.vue'
import { resetPasswordFields } from '@/constants/reset-password-fields'
import { resetPasswordSchema } from '@/models/auth/schema'
import type { TResetPasswordInput } from '@/models/auth/types'
import { useAuthStore } from '@/stores/auth-store'

const authStore = useAuthStore()

const onSubmit = async (input: TResetPasswordInput) => {
  await authStore.resetPassword(input)
}
</script>

<template>
  <AuthForm
    title="Redefinir senha"
    :fields="resetPasswordFields"
    :schema="resetPasswordSchema"
    @submit="onSubmit"
  >
    <RouterLink to="/entrar" class="mb-1 text-center d-block">
      Já tenho uma conta
    </RouterLink>
    <RouterLink to="/cadastro" class="mb-1 text-center d-block">
      Não tenho uma conta
    </RouterLink>
  </AuthForm>
</template>
