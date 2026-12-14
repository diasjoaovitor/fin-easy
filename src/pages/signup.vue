<script setup lang="ts">
import AuthFormLayout from '@/components/auth-form-layout.vue'
import { signUpFields } from '@/constants/sign-up-fields'
import { signUpSchema } from '@/models/auth/schema'
import { useAppStore } from '@/stores/app'

const store = useAppStore()
</script>

<template>
  <AuthFormLayout
    title="Sign Up"
    :fields="signUpFields"
    :schema="signUpSchema"
    :request="store.signUp"
  >
    <RouterLink to="/signin" variant="text" class="mb-1 text-center d-block">
      Já tenho uma conta
    </RouterLink>
  </AuthFormLayout>
</template>
