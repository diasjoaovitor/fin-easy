import { describe, expect, it } from 'vitest'

import { signUpSchema } from './sign-up'

const input = {
  email: 'user@example.com',
  password: '12345678',
  confirmPassword: '12345678'
}

describe('signUpSchema', () => {
  it('accepts matching passwords', () => {
    expect(signUpSchema.safeParse(input).success).toBe(true)
  })

  it('rejects a confirmation that differs from the password', () => {
    const result = signUpSchema.safeParse({
      ...input,
      confirmPassword: '87654321'
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues).toMatchObject([
      { message: 'Senhas não conferem', path: ['confirmPassword'] }
    ])
  })
})
