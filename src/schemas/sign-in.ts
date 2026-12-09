import { email, requiredString, z } from './zod'

export const signInSchema = z.object({
  email,
  password: requiredString('Senha é obrigatória')
})
