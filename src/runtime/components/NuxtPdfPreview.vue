<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { createStyledPdf, makePdfObjectUrl } from '../core/styled-document'
import type { PdfGenerateRequest } from '../core/types'

const props = defineProps<{
  document: PdfGenerateRequest
}>()

const emit = defineEmits<{
  generated: [bytes: Uint8Array]
  error: [error: Error]
}>()

const url = ref<string | null>(null)
const isLoading = ref(false)
const errorMessage = ref('')

watch(() => props.document, () => {
  void generatePreview()
}, {
  deep: true,
  immediate: true
})

onBeforeUnmount(() => {
  revokeUrl()
})

async function generatePreview() {
  isLoading.value = true
  errorMessage.value = ''
  revokeUrl()

  try {
    const bytes = await createStyledPdf(props.document)
    url.value = makePdfObjectUrl(bytes)
    emit('generated', bytes)
  }
  catch (caught) {
    const error = caught instanceof Error ? caught : new Error(String(caught))
    errorMessage.value = error.message
    emit('error', error)
  }
  finally {
    isLoading.value = false
  }
}

function revokeUrl() {
  if (url.value) {
    URL.revokeObjectURL(url.value)
  }

  url.value = null
}
</script>

<template>
  <div class="nuxt-pdf-preview">
    <p
      v-if="isLoading"
      class="nuxt-pdf-preview-state"
    >
      Generation de la previsualisation...
    </p>
    <p
      v-else-if="errorMessage"
      class="nuxt-pdf-preview-state nuxt-pdf-preview-state-error"
    >
      {{ errorMessage }}
    </p>
    <NuxtPdfViewer
      v-else-if="url"
      :src="url"
    />
  </div>
</template>

<style scoped>
.nuxt-pdf-preview {
  display: grid;
  gap: 12px;
}

.nuxt-pdf-preview-state {
  margin: 0;
  padding: 18px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #475569;
  text-align: center;
}

.nuxt-pdf-preview-state-error {
  color: #b91c1c;
}
</style>
