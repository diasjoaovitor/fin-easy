import { createPinia } from 'pinia'
import type { App } from 'vue'

import { router } from '../router'
import { vuetify } from './vuetify'

export const registerPlugins = (app: App): void => {
  app.use(vuetify).use(router).use(createPinia())
}
