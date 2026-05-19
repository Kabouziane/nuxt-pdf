import { cp } from 'node:fs/promises'
import { defineBuildConfig } from 'unbuild'

export default defineBuildConfig({
  clean: true,
  declaration: true,
  entries: [
    'src/module',
    'src/runtime/index'
  ],
  externals: [
    '@nuxt/kit',
    '@nuxt/schema',
    'h3',
    'nuxt',
    'pdf-lib',
    'pdfjs-dist',
    'vue'
  ],
  rollup: {
    emitCJS: false
  },
  hooks: {
    async 'build:done'() {
      await cp('src/runtime', 'dist/runtime', {
        recursive: true
      })
    }
  }
})
