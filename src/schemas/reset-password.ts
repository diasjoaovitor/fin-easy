import { email, z } from './zod'

export const resetPasswordSchema = z.object({ email })
