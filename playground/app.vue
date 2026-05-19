<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createStyledPdf, makePdfObjectUrl, type PdfGenerateRequest, type PdfProject } from '../src/runtime'

const documentModel = ref<PdfGenerateRequest>({
  title: 'nuxt-pdf',
  subtitle: 'Premier PDF genere gratuitement avec pdf-lib',
  style: 'modern',
  blocks: [
    {
      type: 'heading',
      text: 'Framework PDF pour Nuxt'
    },
    {
      type: 'paragraph',
      text: 'Cette preview est generee sans service externe. Le module utilise uniquement des briques open source gratuites dans sa v0.1.'
    },
    {
      type: 'label-value',
      label: 'Licence',
      value: 'MIT'
    },
    {
      type: 'table',
      columns: ['Fonction', 'Etat'],
      rows: [
        ['Viewer PDF.js', 'MVP'],
        ['Creation PDF', 'MVP'],
        ['Edition texte/rectangle', 'MVP'],
        ['Export aplati', 'MVP']
      ]
    }
  ]
})

const editableSource = ref<string | null>(null)
const project = ref<PdfProject | null>(null)

onMounted(async () => {
  const bytes = await createStyledPdf(documentModel.value)
  editableSource.value = makePdfObjectUrl(bytes)
})

onBeforeUnmount(() => {
  if (editableSource.value) {
    URL.revokeObjectURL(editableSource.value)
  }
})
</script>

<template>
  <main class="playground">
    <section class="playground-header">
      <h1>nuxt-pdf</h1>
      <p>Viewer, generation et edition PDF pour Nuxt.</p>
    </section>

    <section>
      <h2>Previsualisation generee</h2>
      <NuxtPdfPreview :document="documentModel" />
    </section>

    <section v-if="editableSource">
      <h2>Edition du PDF</h2>
      <NuxtPdfEditor
        v-model="project"
        :src="editableSource"
      />
    </section>
  </main>
</template>

<style scoped>
.playground {
  display: grid;
  gap: 28px;
  max-width: 1180px;
  margin: 0 auto;
  padding: 32px 18px 56px;
  color: #111827;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.playground-header {
  display: grid;
  gap: 6px;
}

.playground h1,
.playground h2,
.playground p {
  margin: 0;
}

.playground h1 {
  font-size: 32px;
}

.playground h2 {
  margin-bottom: 12px;
  font-size: 20px;
}
</style>
