import { createApp } from 'vue'

import { registerPlugins } from '@/plugins/index'

import App from './app.vue'

const app = createApp(App)

registerPlugins(app)

app.mount('#app')
