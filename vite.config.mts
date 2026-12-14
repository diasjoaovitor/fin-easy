/// <reference types="vitest/config" />
// Plugins
import { fileURLToPath, URL } from 'node:url'

import Vue from '@vitejs/plugin-vue'
import Fonts from 'unplugin-fonts/vite'
// Utilities
import { defineConfig, loadEnv } from 'vite'
import VueDevTools from 'vite-plugin-vue-devtools'
import Vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import VueRouter from 'vue-router/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    VueRouter({
      dts: 'src/typed-router.d.ts',
      caseSensitive: true,
      // Components used by a single page live next to it
      exclude: ['**/_components/**']
    }),
    Vue({
      template: { transformAssetUrls }
    }),
    VueDevTools(),
    // https://github.com/vuetifyjs/vuetify-loader/tree/master/packages/vite-plugin#readme
    Vuetify({
      autoImport: true,
      styles: {
        configFile: 'src/styles/settings.scss'
      }
    }),
    Fonts({
      google: {
        families: [
          {
            name: 'Roboto',
            styles: 'wght@100;300;400;500;700;900'
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('src', import.meta.url))
    }
  },
  // Components that open an overlay are pre-bundled: when Vite discovers one on
  // first use, it re-optimizes and reloads, and the overlay ends up under other
  // layers in dev
  optimizeDeps: {
    include: [
      'vuetify/components/VDateInput',
      'vuetify/components/VDialog',
      'vuetify/components/VMenu',
      'vuetify/components/VNavigationDrawer',
      'vuetify/components/VOverlay',
      'vuetify/components/VSelect'
    ]
  },
  server: {
    port: 3000
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          // The `test` mode only reads .env.test, and the unit tests share the local values
          env: loadEnv('development', process.cwd()),
          include: ['src/**/*.test.ts'],
          setupFiles: ['./vitest.setup.ts']
        }
      }
    ]
  }
})
