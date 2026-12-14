import type { z } from 'zod'

import type { resetPasswordSchema, signInSchema, signUpSchema } from './schema'

export type TSignInInput = z.input<typeof signInSchema>

export type TSignUpInput = z.input<typeof signUpSchema>

export type TResetPasswordInput = z.input<typeof resetPasswordSchema>
