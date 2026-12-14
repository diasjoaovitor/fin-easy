import { createPinia } from 'pinia'
import type { App } from 'vue'

import { router } from '@/router/index'

import { vuetify } from './vuetify'

export const registerPlugins = (app: App): void => {
  // Pinia comes before the router: the navigation guard uses the auth store
  app.use(vuetify).use(createPinia()).use(router)
}
