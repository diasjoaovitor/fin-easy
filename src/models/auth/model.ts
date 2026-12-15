import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  type User
} from 'firebase/auth'

import { auth } from '@/infra/firebase-config'

import { resetPasswordSchema, signInSchema, signUpSchema } from './schema'
import type { TResetPasswordInput, TSignInInput, TSignUpInput } from './types'

const signUp = async (input: TSignUpInput): Promise<void> => {
  const { email, password } = signUpSchema.parse(input)
  const { user } = await createUserWithEmailAndPassword(auth, email, password)
  await sendEmailVerification(user)
}

const signIn = async (input: TSignInInput): Promise<void> => {
  const { email, password } = signInSchema.parse(input)
  await signInWithEmailAndPassword(auth, email, password)
}

const signOut = (): Promise<void> => auth.signOut()

const resendEmailVerification = (user: User): Promise<void> =>
  sendEmailVerification(user)

// firestore.rules reads the email_verified claim from the ID token, which reload() doesn't refresh
const refreshEmailVerification = async (user: User): Promise<boolean> => {
  await user.reload()
  if (!user.emailVerified) return false
  await user.getIdToken(true)
  return true
}

// On startup, Firebase reloads the restored user: emailVerified may already be true while the
// cached ID token still has email_verified: false. The token is read for every user, so a
// revoked session fails here and the auth store signs it out
const syncEmailVerification = async (user: User): Promise<void> => {
  const { claims } = await user.getIdTokenResult()
  if (user.emailVerified && !claims.email_verified) await user.getIdToken(true)
}

const resetPassword = async (input: TResetPasswordInput): Promise<void> => {
  const { email } = resetPasswordSchema.parse(input)
  await sendPasswordResetEmail(auth, email)
}

export const authModel = {
  signUp,
  signIn,
  signOut,
  resendEmailVerification,
  refreshEmailVerification,
  syncEmailVerification,
  resetPassword
}
