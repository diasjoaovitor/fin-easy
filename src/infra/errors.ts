import { FirebaseError } from 'firebase/app'
import { z } from 'zod'

type TAppErrorData = {
  message: string
  action: string
}

export class AppError extends Error {
  readonly action: string

  constructor({ message, action }: TAppErrorData) {
    super(message)
    this.name = 'AppError'
    this.action = action
  }
}

const INVALID_CREDENTIALS: TAppErrorData = {
  message: 'E-mail ou senha incorretos',
  action: 'Confira suas credenciais e tente de novo.'
}

const CONNECTION_FAILED: TAppErrorData = {
  message: 'Não foi possível conectar ao servidor',
  action: 'Verifique sua internet e tente de novo.'
}

const UNKNOWN_ERROR: TAppErrorData = {
  message: 'Erro inesperado',
  action: 'Tente de novo em alguns instantes.'
}

const FIREBASE_ERRORS: Record<string, TAppErrorData> = {
  'auth/email-already-in-use': {
    message: 'E-mail já em uso',
    action: 'Entre com esse e-mail ou cadastre outro.'
  },
  'auth/invalid-credential': INVALID_CREDENTIALS,
  'auth/wrong-password': INVALID_CREDENTIALS,
  'auth/user-not-found': INVALID_CREDENTIALS,
  'auth/invalid-email': {
    message: 'E-mail inválido',
    action: 'Confira o e-mail digitado.'
  },
  'auth/too-many-requests': {
    message: 'Muitas tentativas seguidas',
    action: 'Aguarde alguns minutos e tente de novo.'
  },
  'auth/network-request-failed': CONNECTION_FAILED,
  unavailable: CONNECTION_FAILED,
  'permission-denied': {
    message: 'Acesso negado',
    action: 'Entre de novo na sua conta e confirme seu e-mail.'
  }
}

export const toAppError = (error: unknown): AppError => {
  if (error instanceof AppError) return error

  if (error instanceof z.ZodError)
    return new AppError({
      message: error.issues[0]?.message ?? 'Dados inválidos',
      action: 'Revise os campos e tente de novo.'
    })

  if (error instanceof FirebaseError)
    return new AppError(FIREBASE_ERRORS[error.code] ?? UNKNOWN_ERROR)

  return new AppError(UNKNOWN_ERROR)
}

// The SDK signs the user out on its own only for user-disabled and user-token-expired
// (_isUserInvalidated in firebase-js-sdk): a revoked refresh token keeps a stale session
export const isSessionRevoked = (error: unknown): boolean =>
  error instanceof FirebaseError && error.code === 'auth/invalid-refresh-token'
