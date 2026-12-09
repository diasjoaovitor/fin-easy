import { email, requiredString, z } from './zod'

export const signUpSchema = z
  .object({
    email,
    password: requiredString('Senha é obrigatória').min(
      8,
      'Senha deve ter no mínimo 8 caracteres'
    ),
    confirmPassword: z.string().optional()
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    error: 'Senhas não conferem',
    path: ['confirmPassword']
  })
