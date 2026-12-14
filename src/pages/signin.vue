<script setup lang="ts">
import AuthFormLayout from '@/components/auth-form-layout.vue'
import { signInFields } from '@/constants/sign-in-fields'
import { signInSchema } from '@/models/auth/schema'
import { useAppStore } from '@/stores/app'

const store = useAppStore()
</script>

<template>
  <AuthFormLayout
    title="Sign In"
    :fields="signInFields"
    :schema="signInSchema"
    :request="store.signIn"
  >
    <RouterLink to="/signup" variant="text" class="mb-1 text-center d-block">
      Não tenho uma conta
    </RouterLink>
    <RouterLink to="/reset-password" variant="text" class="text-center d-block">
      Esqueci a senha
    </RouterLink>
  </AuthFormLayout>
</template>
