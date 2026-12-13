import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  type User
} from 'firebase/auth'

import { authConfig } from '@/config'
import type { IAuthService } from '@/interfaces'

export class AuthService implements IAuthService {
  signUp = async (email: string, password: string): Promise<string> => {
    const { user } = await createUserWithEmailAndPassword(
      authConfig,
      email,
      password
    )
    await sendEmailVerification(user)
    return user.uid
  }

  signIn = async (email: string, password: string): Promise<void> => {
    await signInWithEmailAndPassword(authConfig, email, password)
  }

  signOut = async (): Promise<void> => {
    await authConfig.signOut()
  }

  resendEmailVerification = async (user: User): Promise<void> => {
    await sendEmailVerification(user)
  }

  resetPassword = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(authConfig, email)
  }
}
