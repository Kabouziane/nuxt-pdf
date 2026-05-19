import { defineNuxtConfig } from 'nuxt/config'
import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  modules: ['../src/module'],
  devtools: {
    enabled: false
  },
  vite: {
    resolve: {
      alias: {
        'pdf-lib': fileURLToPath(new URL('../node_modules/pdf-lib/dist/pdf-lib.esm.js', import.meta.url))
      }
    },
    optimizeDeps: {
      exclude: [
        'pdfjs-dist'
      ]
    }
  },
  pdf: {
    viewer: {
      defaultScale: 1.05,
      minScale: 0.4,
      maxScale: 2.4
    }
  }
})
