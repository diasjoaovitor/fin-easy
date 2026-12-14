import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'

import { useAuthStore } from '@/stores/auth-store'

import { getAccessRedirect } from './access'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  // On a reload, Firebase restores the session asynchronously
  await authStore.waitForAuthState()
  return getAccessRedirect(to.meta.access, {
    isSignedIn: authStore.user !== null,
    isEmailVerified: authStore.isEmailVerified
  })
})

router.onError((error, to) => {
  if (
    error?.message?.includes?.('Failed to fetch dynamically imported module')
  ) {
    if (localStorage.getItem('vuetify:dynamic-reload')) {
      console.error(
        'Dynamic import error, reloading page did not fix it',
        error
      )
    } else {
      console.log('Reloading page to fix dynamic import error')
      localStorage.setItem('vuetify:dynamic-reload', 'true')
      location.assign(to.fullPath)
    }
  } else {
    console.error(error)
  }
})

const clearDynamicReloadFlag = async (): Promise<void> => {
  await router.isReady()
  localStorage.removeItem('vuetify:dynamic-reload')
}

void clearDynamicReloadFlag()

export { router }
