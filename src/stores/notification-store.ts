import { defineStore } from 'pinia'
import { type Ref, ref } from 'vue'

import { toAppError } from '@/infra/errors'
import type { TNotification } from '@/types/component-props'

const SUCCESS_DURATION = 3000
const ERROR_DURATION = 6000

export const useNotificationStore = defineStore('notification', () => {
  type TRunOptions = {
    isLoading: Ref<boolean>
    errorTitle: string
    successTitle?: string
  }

  const notification = ref<TNotification>({
    isOpen: false,
    type: 'success',
    title: ''
  })

  let closeTimeout: ReturnType<typeof setTimeout> | undefined

  const close = () => {
    clearTimeout(closeTimeout)
    notification.value = { ...notification.value, isOpen: false }
  }

  const show = (data: Omit<TNotification, 'isOpen'>) => {
    clearTimeout(closeTimeout)
    notification.value = { ...data, isOpen: true }
    closeTimeout = setTimeout(
      close,
      data.type === 'success' ? SUCCESS_DURATION : ERROR_DURATION
    )
  }

  const showSuccess = (title: string) => {
    show({ type: 'success', title })
  }

  const showError = (title: string, error: unknown) => {
    console.error(error)
    const { message, action } = toAppError(error)
    show({ type: 'error', title, text: `${message}. ${action}` })
  }

  const run = async (
    action: () => Promise<void>,
    { isLoading, errorTitle, successTitle }: TRunOptions
  ): Promise<boolean> => {
    isLoading.value = true
    try {
      await action()
      if (successTitle) showSuccess(successTitle)
      return true
    } catch (error) {
      showError(errorTitle, error)
      return false
    } finally {
      isLoading.value = false
    }
  }

  return { notification, close, showSuccess, showError, run }
})
