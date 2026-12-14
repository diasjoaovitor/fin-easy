import type { TAuthFormField } from '@/types/component-props'

export const signInFields = [
  {
    name: 'email',
    label: 'Email',
    type: 'email'
  },
  {
    name: 'password',
    label: 'Senha',
    type: 'password'
  }
] as const satisfies readonly TAuthFormField[]
