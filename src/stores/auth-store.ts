import type { User } from 'firebase/auth'
import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'

import { isSessionRevoked } from '@/infra/errors'
import { auth } from '@/infra/firebase-config'
import { authModel } from '@/models/auth/model'
import type {
  TResetPasswordInput,
  TSignInInput,
  TSignUpInput
} from '@/models/auth/types'

import { useNotificationStore } from './notification-store'

export const useAuthStore = defineStore('auth', () => {
  const notificationStore = useNotificationStore()

  // A Firebase User keeps internal state that a deep reactive proxy would wrap
  const user = shallowRef<User | null>(auth.currentUser)
  // reload() updates user.emailVerified without a new auth state, so it is tracked apart from user
  const isEmailVerified = ref(auth.currentUser?.emailVerified ?? false)
  const isLoading = ref(false)

  auth.onAuthStateChanged((currentUser) => {
    user.value = currentUser
    isEmailVerified.value = currentUser?.emailVerified ?? false
  })

  const syncRestoredUser = async (): Promise<void> => {
    await auth.authStateReady()
    if (!auth.currentUser) return
    try {
      await authModel.syncEmailVerification(auth.currentUser)
    } catch (error) {
      if (isSessionRevoked(error)) {
        await authModel.signOut()
        return
      }
      console.error(error)
    }
    isEmailVerified.value = auth.currentUser.emailVerified
  }

  let authStateReady: Promise<void> | undefined

  const waitForAuthState = (): Promise<void> =>
    (authStateReady ??= syncRestoredUser())

  const signUp = (input: TSignUpInput) =>
    notificationStore.run(() => authModel.signUp(input), {
      isLoading,
      errorTitle: 'Erro ao criar a conta'
    })

  const signIn = (input: TSignInInput) =>
    notificationStore.run(() => authModel.signIn(input), {
      isLoading,
      errorTitle: 'Erro ao entrar'
    })

  const signOut = () =>
    notificationStore.run(() => authModel.signOut(), {
      isLoading,
      errorTitle: 'Erro ao sair'
    })

  const resetPassword = (input: TResetPasswordInput) =>
    notificationStore.run(() => authModel.resetPassword(input), {
      isLoading,
      errorTitle: 'Erro ao redefinir a senha',
      successTitle: 'E-mail de redefinição enviado!'
    })

  const resendEmailVerification = () =>
    notificationStore.run(
      async () => {
        if (user.value) await authModel.resendEmailVerification(user.value)
      },
      {
        isLoading,
        errorTitle: 'Erro ao reenviar o e-mail de verificação',
        successTitle: 'E-mail de verificação reenviado!'
      }
    )

  // Runs in the background whenever the tab becomes visible: no loader, and no alert on failure
  const refreshEmailVerification = async (): Promise<boolean> => {
    if (!user.value) return false
    try {
      isEmailVerified.value = await authModel.refreshEmailVerification(
        user.value
      )
    } catch (error) {
      console.error(error)
    }
    return isEmailVerified.value
  }

  return {
    user,
    isEmailVerified,
    isLoading,
    waitForAuthState,
    signUp,
    signIn,
    signOut,
    resetPassword,
    resendEmailVerification,
    refreshEmailVerification
  }
})
