import { FirebaseError } from 'firebase/app'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { AppError, isSessionRevoked, toAppError } from './errors'

const createFirebaseError = (code: string): FirebaseError =>
  new FirebaseError(code, 'Firebase error')

describe('toAppError', () => {
  it.each([
    ['auth/email-already-in-use', 'E-mail já em uso'],
    ['auth/invalid-credential', 'E-mail ou senha incorretos'],
    ['auth/wrong-password', 'E-mail ou senha incorretos'],
    ['auth/user-not-found', 'E-mail ou senha incorretos'],
    ['auth/invalid-email', 'E-mail inválido'],
    ['auth/too-many-requests', 'Muitas tentativas seguidas'],
    ['auth/network-request-failed', 'Não foi possível conectar ao servidor'],
    ['unavailable', 'Não foi possível conectar ao servidor'],
    ['permission-denied', 'Acesso negado']
  ])('maps the Firebase code %s to its message', (code, message) => {
    const error = toAppError(createFirebaseError(code))

    expect(error).toBeInstanceOf(AppError)
    expect(error.message).toBe(message)
    expect(error.action).not.toBe('')
  })

  it('maps an unknown Firebase code to a generic error', () => {
    expect(toAppError(createFirebaseError('auth/internal-error')).message).toBe(
      'Erro inesperado'
    )
  })

  it('uses the first validation issue as the message', () => {
    const result = z.object({ value: z.number('Valor inválido') }).safeParse({})

    expect(toAppError(result.error).message).toBe('Valor inválido')
  })

  it('returns an AppError unchanged', () => {
    const error = new AppError({ message: 'Erro', action: 'Ação' })

    expect(toAppError(error)).toBe(error)
  })

  it('maps any other error to a generic error', () => {
    expect(toAppError(new Error('boom')).message).toBe('Erro inesperado')
  })
})

describe('isSessionRevoked', () => {
  it('detects a revoked refresh token', () => {
    expect(
      isSessionRevoked(createFirebaseError('auth/invalid-refresh-token'))
    ).toBe(true)
  })

  it.each([
    createFirebaseError('auth/network-request-failed'),
    new Error('auth/invalid-refresh-token')
  ])('ignores any other error', (error) => {
    expect(isSessionRevoked(error)).toBe(false)
  })
})
