import { describe, expect, it } from 'vitest'

import { getAccessRedirect } from './access'

const signedOut = { isSignedIn: false, isEmailVerified: false }
const unverified = { isSignedIn: true, isEmailVerified: false }
const verified = { isSignedIn: true, isEmailVerified: true }

describe('getAccessRedirect', () => {
  it('lets anyone open a route without access rules', () => {
    expect(getAccessRedirect(undefined, signedOut)).toBeUndefined()
  })

  describe('guest routes', () => {
    it('let a signed-out user in', () => {
      expect(getAccessRedirect('guest', signedOut)).toBeUndefined()
    })

    it('let an unverified user in', () => {
      expect(getAccessRedirect('guest', unverified)).toBeUndefined()
    })

    it('send a verified user to the wallet', () => {
      expect(getAccessRedirect('guest', verified)).toBe('/')
    })
  })

  describe('unverified routes', () => {
    it('send a signed-out user to sign in', () => {
      expect(getAccessRedirect('unverified', signedOut)).toBe('/entrar')
    })

    it('let an unverified user in', () => {
      expect(getAccessRedirect('unverified', unverified)).toBeUndefined()
    })

    it('send a verified user to the wallet', () => {
      expect(getAccessRedirect('unverified', verified)).toBe('/')
    })
  })

  describe('verified routes', () => {
    it('send a signed-out user to sign in', () => {
      expect(getAccessRedirect('verified', signedOut)).toBe('/entrar')
    })

    it('send an unverified user to verify the email', () => {
      expect(getAccessRedirect('verified', unverified)).toBe('/verificar-email')
    })

    it('let a verified user in', () => {
      expect(getAccessRedirect('verified', verified)).toBeUndefined()
    })
  })
})
