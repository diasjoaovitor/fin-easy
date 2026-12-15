import { z } from 'zod'

// Fallback for messages the schemas don't set themselves
z.config(z.locales.ptBR())

export const requiredString = (message: string): z.ZodString =>
  z.string({ error: message }).min(1, message)

export const email = requiredString('E-mail é obrigatório').pipe(
  z.email('E-mail inválido')
)

export { z } from 'zod'
