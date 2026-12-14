import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

import { createVuetify } from 'vuetify'
import { StringDateAdapter } from 'vuetify/date/adapters/string'
import { pt } from 'vuetify/locale'

export const vuetify = createVuetify({
  theme: {
    defaultTheme: 'dark'
  },
  date: {
    adapter: StringDateAdapter,
    locale: {
      pt: 'pt-BR'
    }
  },
  locale: {
    locale: 'pt',
    messages: {
      pt
    }
  }
})
