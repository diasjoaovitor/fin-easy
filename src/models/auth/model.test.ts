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
  const user = {
    emailVerified,
    getIdToken,
    getIdTokenResult: vi
      .fn()
      .mockResolvedValue({ claims: { email_verified: tokenEmailVerified } })
  } as unknown as User
  return { user, getIdToken }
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

  it('keeps the token of an unverified user', async () => {
    const { user, getIdToken } = createUser({
      emailVerified: false,
      tokenEmailVerified: false
    })

    await authModel.syncEmailVerification(user)

    expect(getIdToken).not.toHaveBeenCalled()
  })
})
