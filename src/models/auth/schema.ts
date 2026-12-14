import { email, requiredString, z } from '@/infra/zod'

export const signInSchema = z.object({
  email,
  password: requiredString('Senha é obrigatória')
})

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

export const resetPasswordSchema = z.object({ email })
