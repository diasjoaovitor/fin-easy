import type { TAuthFormField } from '@/types'

export const resetPasswordFields = [
  {
    name: 'email',
    label: 'Email',
    type: 'email'
  }
] as const satisfies readonly TAuthFormField[]
