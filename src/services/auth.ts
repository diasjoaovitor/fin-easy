import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  type User
} from 'firebase/auth'

import { auth } from '@/infra/firebase-config'
import type { IAuthService } from '@/interfaces'

export class AuthService implements IAuthService {
  signUp = async (email: string, password: string): Promise<string> => {
    const { user } = await createUserWithEmailAndPassword(auth, email, password)
    await sendEmailVerification(user)
    return user.uid
  }

  signIn = async (email: string, password: string): Promise<void> => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  signOut = async (): Promise<void> => {
    await auth.signOut()
  }

  resendEmailVerification = async (user: User): Promise<void> => {
    await sendEmailVerification(user)
  }

  // firestore.rules reads the email_verified claim from the ID token, which reload() doesn't refresh
  refreshEmailVerification = async (user: User): Promise<boolean> => {
    await user.reload()
    if (!user.emailVerified) return false
    await user.getIdToken(true)
    return true
  }

  resetPassword = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(auth, email)
  }
}
