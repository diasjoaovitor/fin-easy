import type { TAuthFormField } from '@/types/component-props'

export const resetPasswordFields = [
  {
    name: 'email',
    label: 'E-mail',
    type: 'email'
  }
] as const satisfies readonly TAuthFormField[]
