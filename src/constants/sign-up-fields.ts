import type { TAuthFormField } from '@/types'

export const signUpFields = [
  {
    name: 'email',
    label: 'Email',
    type: 'email'
  },
  {
    name: 'password',
    label: 'Senha',
    type: 'password'
  },
  {
    name: 'confirmPassword',
    label: 'Confirme a senha',
    type: 'password'
  }
] as const satisfies readonly TAuthFormField[]
