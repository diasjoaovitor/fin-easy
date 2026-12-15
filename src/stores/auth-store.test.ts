import { FirebaseError } from 'firebase/app'
import type { User } from 'firebase/auth'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { authModel } from '@/models/auth/model'

import { useAuthStore } from './auth-store'
import { useNotificationStore } from './notification-store'

const { auth } = vi.hoisted(() => ({
  auth: {
    currentUser: {
      email: 'user@example.com',
      emailVerified: false
    } as User | null,
    onAuthStateChanged: () => {},
    authStateReady: () => Promise.resolve()
  }
}))

vi.mock('@/infra/firebase-config', () => ({ auth }))

describe('useAuthStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('shows an error when signing in fails', async () => {
    vi.spyOn(authModel, 'signIn').mockRejectedValueOnce(
      new FirebaseError('auth/invalid-credential', 'invalid')
    )
    const authStore = useAuthStore()

    const isSignedIn = await authStore.signIn({
      email: 'user@example.com',
      password: 'password'
    })

    expect(isSignedIn).toBe(false)
    expect(authStore.isLoading).toBe(false)
    expect(useNotificationStore().notification).toMatchObject({
      isOpen: true,
      type: 'error',
      title: 'Erro ao entrar',
      text: 'E-mail ou senha incorretos. Confira suas credenciais e tente de novo.'
    })
  })

  it('marks the email as verified once the refresh confirms it', async () => {
    vi.spyOn(authModel, 'refreshEmailVerification').mockResolvedValueOnce(true)
    const authStore = useAuthStore()

    expect(await authStore.refreshEmailVerification()).toBe(true)
    expect(authStore.isEmailVerified).toBe(true)
  })

  it('keeps the email unverified, with no alert, when the refresh fails', async () => {
    vi.spyOn(authModel, 'refreshEmailVerification').mockRejectedValueOnce(
      new FirebaseError('unavailable', 'offline')
    )
    const authStore = useAuthStore()

    expect(await authStore.refreshEmailVerification()).toBe(false)
    expect(authStore.isEmailVerified).toBe(false)
    expect(useNotificationStore().notification.isOpen).toBe(false)
  })

  it('signs out a restored session whose refresh token was revoked', async () => {
    vi.spyOn(authModel, 'syncEmailVerification').mockRejectedValueOnce(
      new FirebaseError('auth/invalid-refresh-token', 'revoked')
    )
    const signOut = vi.spyOn(authModel, 'signOut').mockResolvedValueOnce()
    const authStore = useAuthStore()

    await authStore.waitForAuthState()

    expect(signOut).toHaveBeenCalled()
  })

  it('keeps a restored session when the token check fails offline', async () => {
    vi.spyOn(authModel, 'syncEmailVerification').mockRejectedValueOnce(
      new FirebaseError('auth/network-request-failed', 'offline')
    )
    const signOut = vi.spyOn(authModel, 'signOut')
    const authStore = useAuthStore()

    await authStore.waitForAuthState()

    expect(signOut).not.toHaveBeenCalled()
  })
})
