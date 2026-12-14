import type { TAuthFormField } from '@/types/component-props'

export const resetPasswordFields = [
  {
    name: 'email',
    label: 'Email',
    type: 'email'
  }
] as const satisfies readonly TAuthFormField[]
