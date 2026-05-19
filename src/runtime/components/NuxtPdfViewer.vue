<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import type { PdfSource } from '../core/types'

const props = withDefaults(defineProps<{
  src?: PdfSource | null
  scale?: number
  minScale?: number
  maxScale?: number
  showToolbar?: boolean
}>(), {
  src: null,
  scale: 1.15,
  minScale: 0.4,
  maxScale: 3,
  showToolbar: true
})

const emit = defineEmits<{
  loaded: [payload: { pages: number }]
  'page-rendered': [payload: { page: number; width: number; height: number }]
  error: [error: Error]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const pdf = shallowRef<PDFDocumentProxy | null>(null)
const renderTask = shallowRef<RenderTask | null>(null)
const pageNumber = ref(1)
const pageCount = ref(0)
const scaleValue = ref(props.scale)
const rotation = ref(0)
const isLoading = ref(false)
const errorMessage = ref('')

const canGoPrevious = computed(() => pageNumber.value > 1)
const canGoNext = computed(() => pageNumber.value < pageCount.value)
const pageLabel = computed(() => pageCount.value ? `${pageNumber.value} / ${pageCount.value}` : '-')

watch(() => props.src, () => {
  void loadDocument()
}, {
  immediate: true
})

watch([pageNumber, scaleValue, rotation], () => {
  void renderCurrentPage()
})

onBeforeUnmount(() => {
  renderTask.value?.cancel()
  pdf.value?.destroy()
})

async function loadDocument() {
  if (!props.src || import.meta.server) {
    return
  }

  isLoading.value = true
  errorMessage.value = ''
  renderTask.value?.cancel()
  await pdf.value?.destroy()
  pdf.value = null

  try {
    const pdfjs = await import('pdfjs-dist')
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url).toString()
    const loadingTask = pdfjs.getDocument(makePdfDocumentInput(props.src))
    pdf.value = await loadingTask.promise
    pageCount.value = pdf.value.numPages
    pageNumber.value = 1
    emit('loaded', {
      pages: pageCount.value
    })
    await nextTick()
    await renderCurrentPage()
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

async function renderCurrentPage() {
  if (!pdf.value || !canvasRef.value || import.meta.server) {
    return
  }

  renderTask.value?.cancel()

  try {
    const page = await pdf.value.getPage(pageNumber.value)
    const viewport = page.getViewport({
      scale: scaleValue.value,
      rotation: rotation.value
    })
    const canvas = canvasRef.value
    const context = canvas.getContext('2d')

    if (!context) {
      throw new Error('Unable to create a 2D canvas context.')
    }

    canvas.width = Math.floor(viewport.width)
    canvas.height = Math.floor(viewport.height)
    canvas.style.width = `${viewport.width}px`
    canvas.style.height = `${viewport.height}px`
    context.clearRect(0, 0, canvas.width, canvas.height)

    renderTask.value = page.render({
      canvas,
      canvasContext: context,
      viewport
    })
    await renderTask.value.promise
    emit('page-rendered', {
      page: pageNumber.value,
      width: viewport.width,
      height: viewport.height
    })
  }
  catch (caught) {
    if (caught instanceof Error && caught.name === 'RenderingCancelledException') {
      return
    }

    const error = caught instanceof Error ? caught : new Error(String(caught))
    errorMessage.value = error.message
    emit('error', error)
  }
}

function makePdfDocumentInput(source: PdfSource) {
  if (typeof source === 'string') {
    return {
      url: source
    }
  }

  const data = source instanceof Uint8Array ? source : new Uint8Array(source)
  return {
    data
  }
}

function previousPage() {
  if (canGoPrevious.value) {
    pageNumber.value -= 1
  }
}

function nextPage() {
  if (canGoNext.value) {
    pageNumber.value += 1
  }
}

function zoomIn() {
  scaleValue.value = Math.min(props.maxScale, Number((scaleValue.value + 0.15).toFixed(2)))
}

function zoomOut() {
  scaleValue.value = Math.max(props.minScale, Number((scaleValue.value - 0.15).toFixed(2)))
}

function rotateClockwise() {
  rotation.value = (rotation.value + 90) % 360
}
</script>

<template>
  <div class="nuxt-pdf-viewer">
    <div
      v-if="showToolbar"
      class="nuxt-pdf-toolbar"
    >
      <button
        type="button"
        :disabled="!canGoPrevious"
        @click="previousPage"
      >
        Precedent
      </button>
      <span>{{ pageLabel }}</span>
      <button
        type="button"
        :disabled="!canGoNext"
        @click="nextPage"
      >
        Suivant
      </button>
      <button
        type="button"
        @click="zoomOut"
      >
        -
      </button>
      <span>{{ Math.round(scaleValue * 100) }}%</span>
      <button
        type="button"
        @click="zoomIn"
      >
        +
      </button>
      <button
        type="button"
        @click="rotateClockwise"
      >
        Rotation
      </button>
    </div>

    <div class="nuxt-pdf-stage">
      <p
        v-if="isLoading"
        class="nuxt-pdf-state"
      >
        Chargement du PDF...
      </p>
      <p
        v-else-if="errorMessage"
        class="nuxt-pdf-state nuxt-pdf-state-error"
      >
        {{ errorMessage }}
      </p>
      <canvas
        v-show="!isLoading && !errorMessage"
        ref="canvasRef"
        class="nuxt-pdf-canvas"
      />
    </div>
  </div>
</template>

<style scoped>
.nuxt-pdf-viewer {
  display: grid;
  gap: 12px;
  color: #111827;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.nuxt-pdf-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #ffffff;
}

.nuxt-pdf-toolbar button {
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #f8fafc;
  color: #0f172a;
  cursor: pointer;
}

.nuxt-pdf-toolbar button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.nuxt-pdf-stage {
  min-height: 360px;
  overflow: auto;
  padding: 18px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #f3f4f6;
}

.nuxt-pdf-canvas {
  display: block;
  margin: 0 auto;
  background: #ffffff;
  box-shadow: 0 14px 40px rgb(15 23 42 / 18%);
}

.nuxt-pdf-state {
  margin: 0;
  padding: 18px;
  text-align: center;
  color: #475569;
}

.nuxt-pdf-state-error {
  color: #b91c1c;
}
</style>
