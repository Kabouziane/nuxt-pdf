import {
  addComponentsDir,
  addImportsDir,
  addServerHandler,
  createResolver,
  defineNuxtModule
} from '@nuxt/kit'
import type { Nuxt } from '@nuxt/schema'

export interface NuxtPdfModuleOptions {
  routePrefix: string
  viewer: {
    defaultScale: number
    minScale: number
    maxScale: number
  }
  editor: {
    enabled: boolean
    defaultFontSize: number
    defaultTextColor: string
  }
  generator: {
    enabled: boolean
  }
}

export interface NuxtPdfUserOptions {
  routePrefix?: string
  viewer?: Partial<NuxtPdfModuleOptions['viewer']>
  editor?: Partial<NuxtPdfModuleOptions['editor']>
  generator?: Partial<NuxtPdfModuleOptions['generator']>
}

const defaults: NuxtPdfModuleOptions = {
  routePrefix: '/api/_nuxt-pdf',
  viewer: {
    defaultScale: 1.15,
    minScale: 0.4,
    maxScale: 3
  },
  editor: {
    enabled: true,
    defaultFontSize: 18,
    defaultTextColor: '#111827'
  },
  generator: {
    enabled: true
  }
}

declare module '@nuxt/schema' {
  interface NuxtConfig {
    pdf?: NuxtPdfUserOptions
  }

  interface NuxtOptions {
    pdf?: NuxtPdfModuleOptions
  }
}

export default defineNuxtModule<NuxtPdfModuleOptions>({
  meta: {
    name: 'nuxt-pdf',
    configKey: 'pdf',
    compatibility: {
      nuxt: '>=3.12.0'
    }
  },
  defaults,
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)

    exposePublicRuntimeConfig(nuxt, options)

    addComponentsDir({
      path: resolver.resolve('./runtime/components'),
      pathPrefix: false
    })

    addImportsDir(resolver.resolve('./runtime/composables'))

    if (options.generator.enabled) {
      addServerHandler({
        route: `${options.routePrefix}/generate`,
        method: 'post',
        handler: resolver.resolve('./runtime/server/api/generate.post')
      })
    }
  }
})

function exposePublicRuntimeConfig(nuxt: Nuxt, options: NuxtPdfModuleOptions) {
  const publicConfig = nuxt.options.runtimeConfig.public as Record<string, unknown>
  const existing = typeof publicConfig.pdf === 'object' && publicConfig.pdf !== null
    ? publicConfig.pdf as Record<string, unknown>
    : {}

  publicConfig.pdf = {
    ...existing,
    routePrefix: options.routePrefix,
    viewer: options.viewer,
    editor: options.editor,
    generator: options.generator
  }
}
