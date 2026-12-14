import type { InputTypeHTMLAttribute } from 'vue'

export type TFormMode = 'create' | 'update'

export type TNotification = {
  isOpen: boolean
  title: string
  type: 'success' | 'info' | 'warning' | 'error'
  text?: string
}

export type TAuthFormField<TName extends string = string> = {
  name: TName
  label: string
  type: InputTypeHTMLAttribute
}
