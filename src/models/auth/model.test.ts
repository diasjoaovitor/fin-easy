import type { User } from 'firebase/auth'
import { describe, expect, it, vi } from 'vitest'

import { authModel } from './model'

vi.mock('@/infra/firebase-config', () => ({ auth: {} }))

const createUser = ({
  emailVerified,
  tokenEmailVerified
}: {
  emailVerified: boolean
  tokenEmailVerified: boolean
}) => {
  const getIdToken = vi.fn().mockResolvedValue('token')
  const getIdTokenResult = vi
    .fn()
    .mockResolvedValue({ claims: { email_verified: tokenEmailVerified } })
  const user = {
    emailVerified,
    getIdToken,
    getIdTokenResult
  } as unknown as User
  return { user, getIdToken, getIdTokenResult }
}

describe('authModel.syncEmailVerification', () => {
  it('refreshes the token of a verified user whose token is outdated', async () => {
    const { user, getIdToken } = createUser({
      emailVerified: true,
      tokenEmailVerified: false
    })

    await authModel.syncEmailVerification(user)

    expect(getIdToken).toHaveBeenCalledWith(true)
  })

  it('keeps the token when it already has the verified email', async () => {
    const { user, getIdToken } = createUser({
      emailVerified: true,
      tokenEmailVerified: true
    })

    await authModel.syncEmailVerification(user)

    expect(getIdToken).not.toHaveBeenCalled()
  })

  it('checks the token of an unverified user without refreshing it', async () => {
    const { user, getIdToken, getIdTokenResult } = createUser({
      emailVerified: false,
      tokenEmailVerified: false
    })

    await authModel.syncEmailVerification(user)

    expect(getIdTokenResult).toHaveBeenCalled()
    expect(getIdToken).not.toHaveBeenCalled()
  })
})
