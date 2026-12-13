import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

import DayJsAdapter from '@date-io/dayjs'
import ptBR from 'dayjs/locale/pt-br'
import { createVuetify } from 'vuetify'
import { VDateInput } from 'vuetify/labs/VDateInput'
import { pt } from 'vuetify/locale'

export const vuetify = createVuetify({
  theme: {
    defaultTheme: 'dark'
  },
  components: {
    VDateInput
  },
  date: {
    adapter: DayJsAdapter,
    locale: {
      pt: ptBR
    }
  },
  locale: {
    locale: 'pt',
    messages: {
      pt
    }
  }
})
