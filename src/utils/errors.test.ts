import type { AuthError } from 'firebase/auth'
import { describe, expect, it } from 'vitest'

import { getAuthErrorMessage } from './errors'

const createAuthError = (code: string): AuthError => ({ code }) as AuthError

describe('getAuthErrorMessage', () => {
  it.each([
    ['auth/email-already-in-use', 'Email já em uso'],
    ['auth/wrong-password', 'Verifique suas credenciais'],
    ['auth/invalid-credential', 'Verifique suas credenciais'],
    ['auth/invalid-email', 'Email inválido'],
    ['auth/user-not-found', 'Usuário não existe'],
    ['auth/internal-error', 'Erro interno']
  ])('maps %s to its message', (code, message) => {
    expect(getAuthErrorMessage(createAuthError(code))).toBe(message)
  })

  it('returns a generic message for an unknown code', () => {
    expect(getAuthErrorMessage(createAuthError('auth/too-many-requests'))).toBe(
      'Erro desconhecido'
    )
  })
})
