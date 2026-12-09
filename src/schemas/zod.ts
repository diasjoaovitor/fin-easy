import { z } from 'zod'

// Fallback for messages the schemas don't set themselves
z.config(z.locales.ptBR())

export { z }

export const requiredString = (message: string) =>
  z.string({ error: message }).min(1, message)

export const email = requiredString('Email é obrigatório').pipe(
  z.email('Email inválido')
)
