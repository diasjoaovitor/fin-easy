import type { TAuthFormField } from '@/types/component-props'

export const signUpFields = [
  {
    name: 'email',
    label: 'E-mail',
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
