# nuxt-pdf

`nuxt-pdf` is a free and open source Nuxt module to view, create, preview, edit and generate PDF documents.

Current status: `v0.1.0` MVP.

## What Is Included

- PDF viewer powered by PDF.js.
- PDF preview component for generated documents.
- PDF editor with text and rectangle overlays.
- Client-side export that flattens overlays into the final PDF with `pdf-lib`.
- Nitro server route to generate styled PDFs from structured JSON.
- Composables for custom UIs.
- MIT project license.

## Free/Open Source Policy

The v0.1 core uses only free and open source dependencies:

| Package | Purpose | License |
| --- | --- | --- |
| Nuxt / Vue | Framework integration | MIT |
| PDF.js / `pdfjs-dist` | PDF rendering | Apache-2.0 |
| `pdf-lib` | PDF creation/manipulation | MIT |
| `unbuild`, Vitest, TypeScript | Build/test tooling | MIT / Apache-2.0 |

No paid SaaS, proprietary SDK, usage-metered API, or commercial PDF engine is required by the core package.

## Install

```bash
npm install nuxt-pdf
```

Then add the module:

```ts
export default defineNuxtConfig({
  modules: ['nuxt-pdf']
})
```

## Viewer

```vue
<template>
  <NuxtPdfViewer src="/documents/sample.pdf" />
</template>
```

## Generate And Preview

```vue
<script setup lang="ts">
const document = {
  title: 'Facture',
  subtitle: 'Generation gratuite avec nuxt-pdf',
  style: 'invoice',
  blocks: [
    {
      type: 'label-value',
      label: 'Client',
      value: 'Kabouziane'
    },
    {
      type: 'table',
      columns: ['Produit', 'Quantite', 'Total'],
      rows: [
        ['Module PDF', 1, '0 EUR']
      ]
    }
  ]
}
</script>

<template>
  <NuxtPdfPreview :document="document" />
</template>
```

## Edit And Export

```vue
<script setup lang="ts">
const project = ref(null)
</script>

<template>
  <NuxtPdfEditor
    v-model="project"
    src="/documents/contract.pdf"
  />
</template>
```

The editor stores changes as overlay elements. Export flattens those overlays into the resulting PDF. This is reliable for adding content without pretending to destructively rewrite arbitrary existing PDF content streams.

## Composables

```ts
const { generate, download } = usePdfGenerator()

await download({
  title: 'Rapport',
  style: 'modern',
  blocks: [
    {
      type: 'paragraph',
      text: 'Document genere depuis une app Nuxt.'
    }
  ]
})
```

```ts
const editor = usePdfEditor()
editor.ensurePage({
  pageIndex: 0,
  width: 595.28,
  height: 841.89,
  rotation: 0
})
editor.addText(0, {
  text: 'Signature client'
})
```

## Module Options

```ts
export default defineNuxtConfig({
  modules: ['nuxt-pdf'],
  pdf: {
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
})
```

## Development

Because this package is a Nuxt module, prepare Nuxt types before typechecking:

```bash
npm install
npm run dev:prepare
npm run build
npm run test
```

Run the playground:

```bash
npm run dev
```

## Roadmap

- Multi-page virtualized viewer.
- Text layer and search UI.
- Image/signature overlays.
- Undo/redo history.
- Template presets for invoice, report, contract and certificate.
- Optional all-free adapters for compression/linearization where available.

## License

MIT. See [LICENSE](./LICENSE).
