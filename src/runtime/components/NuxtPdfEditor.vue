<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { exportProjectToPdf } from '../core/pdf-export'
import { downloadPdfBytes } from '../core/styled-document'
import { makeId } from '../core/source'
import type {
  PdfOverlayElement,
  PdfProject,
  PdfRectangleElement,
  PdfSource,
  PdfTextElement
} from '../core/types'

const props = withDefaults(defineProps<{
  src: PdfSource
  modelValue?: PdfProject | null
  scale?: number
  defaultFontSize?: number
  defaultTextColor?: string
  downloadFilename?: string
}>(), {
  modelValue: null,
  scale: 1.15,
  defaultFontSize: 18,
  defaultTextColor: '#111827',
  downloadFilename: 'nuxt-pdf-export.pdf'
})

const emit = defineEmits<{
  'update:modelValue': [project: PdfProject]
  exported: [payload: { bytes: Uint8Array; project: PdfProject }]
  error: [error: Error]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const pdf = shallowRef<PDFDocumentProxy | null>(null)
const renderTask = shallowRef<RenderTask | null>(null)
const project = ref<PdfProject>(props.modelValue ?? createProject())
const selectedElementId = ref<string | null>(null)
const pageNumber = ref(1)
const pageCount = ref(0)
const scaleValue = ref(props.scale)
const isLoading = ref(false)
const isExporting = ref(false)
const errorMessage = ref('')
const pageSize = ref({
  width: 0,
  height: 0
})
const dragState = ref<{
  id: string
  pointerX: number
  pointerY: number
  originX: number
  originY: number
} | null>(null)

const currentPage = computed(() => {
  return project.value.pages.find(page => page.pageIndex === pageNumber.value - 1)
})

const sortedElements = computed(() => {
  return [...(currentPage.value?.elements ?? [])].sort((a, b) => a.zIndex - b.zIndex)
})

const selectedElement = computed(() => {
  return sortedElements.value.find(element => element.id === selectedElementId.value) ?? null
})

watch(() => props.modelValue, (value) => {
  if (value && value !== project.value) {
    project.value = value
  }
})

watch(() => props.src, () => {
  void loadDocument()
}, {
  immediate: true
})

watch([pageNumber, scaleValue], () => {
  void renderCurrentPage()
})

watch(project, (value) => {
  emit('update:modelValue', value)
}, {
  deep: true
})

onBeforeUnmount(() => {
  renderTask.value?.cancel()
  pdf.value?.destroy()
})

async function loadDocument() {
  if (import.meta.server) {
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
      scale: scaleValue.value
    })
    const unscaled = page.getViewport({
      scale: 1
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
    pageSize.value = {
      width: viewport.width,
      height: viewport.height
    }
    ensureProjectPage(pageNumber.value - 1, unscaled.width, unscaled.height)
    context.clearRect(0, 0, canvas.width, canvas.height)
    renderTask.value = page.render({
      canvas,
      canvasContext: context,
      viewport
    })
    await renderTask.value.promise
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

function ensureProjectPage(pageIndex: number, width: number, height: number) {
  const existing = project.value.pages.find(page => page.pageIndex === pageIndex)

  if (existing) {
    existing.width = width
    existing.height = height
    return existing
  }

  const page = {
    pageIndex,
    width,
    height,
    rotation: 0 as const,
    elements: []
  }

  project.value.pages.push(page)
  return page
}

function addText() {
  const page = currentPage.value

  if (!page) {
    return
  }

  const element: PdfTextElement = {
    id: makeId('text'),
    type: 'text',
    pageIndex: page.pageIndex,
    x: 72,
    y: 72,
    width: 190,
    height: 36,
    zIndex: nextZIndex(),
    text: 'Nouveau texte',
    fontFamily: 'Helvetica',
    fontSize: props.defaultFontSize,
    fontWeight: 'normal',
    color: props.defaultTextColor,
    opacity: 1,
    rotation: 0
  }

  page.elements.push(element)
  selectedElementId.value = element.id
}

function addRectangle() {
  const page = currentPage.value

  if (!page) {
    return
  }

  const element: PdfRectangleElement = {
    id: makeId('rect'),
    type: 'rectangle',
    pageIndex: page.pageIndex,
    x: 96,
    y: 96,
    width: 160,
    height: 78,
    zIndex: nextZIndex(),
    fill: '#fef3c7',
    stroke: '#d97706',
    strokeWidth: 1,
    opacity: 0.6,
    rotation: 0
  }

  page.elements.push(element)
  selectedElementId.value = element.id
}

function removeSelected() {
  if (!currentPage.value || !selectedElementId.value) {
    return
  }

  const index = currentPage.value.elements.findIndex(element => element.id === selectedElementId.value)

  if (index !== -1) {
    currentPage.value.elements.splice(index, 1)
    selectedElementId.value = null
  }
}

function nextZIndex() {
  return (currentPage.value?.elements ?? []).reduce((highest, element) => Math.max(highest, element.zIndex), 0) + 1
}

function updateSelected(patch: Partial<PdfOverlayElement>) {
  if (!selectedElement.value || selectedElement.value.locked) {
    return
  }

  Object.assign(selectedElement.value, patch)
  project.value.updatedAt = new Date().toISOString()
}

function previousPage() {
  if (pageNumber.value > 1) {
    pageNumber.value -= 1
  }
}

function nextPage() {
  if (pageNumber.value < pageCount.value) {
    pageNumber.value += 1
  }
}

function zoomIn() {
  scaleValue.value = Math.min(3, Number((scaleValue.value + 0.15).toFixed(2)))
}

function zoomOut() {
  scaleValue.value = Math.max(0.4, Number((scaleValue.value - 0.15).toFixed(2)))
}

function elementStyle(element: PdfOverlayElement) {
  return {
    left: `${element.x * scaleValue.value}px`,
    top: `${element.y * scaleValue.value}px`,
    width: `${element.width * scaleValue.value}px`,
    height: `${element.height * scaleValue.value}px`,
    zIndex: element.zIndex,
    opacity: element.opacity ?? 1,
    transform: `rotate(${element.rotation ?? 0}deg)`
  }
}

function startDrag(event: PointerEvent, element: PdfOverlayElement) {
  if (element.locked) {
    return
  }

  selectedElementId.value = element.id
  dragState.value = {
    id: element.id,
    pointerX: event.clientX,
    pointerY: event.clientY,
    originX: element.x,
    originY: element.y
  }
  window.addEventListener('pointermove', handleDrag)
  window.addEventListener('pointerup', stopDrag, {
    once: true
  })
}

function handleDrag(event: PointerEvent) {
  const drag = dragState.value

  if (!drag) {
    return
  }

  const element = currentPage.value?.elements.find(item => item.id === drag.id)

  if (!element) {
    return
  }

  element.x = Math.max(0, drag.originX + (event.clientX - drag.pointerX) / scaleValue.value)
  element.y = Math.max(0, drag.originY + (event.clientY - drag.pointerY) / scaleValue.value)
}

function stopDrag() {
  dragState.value = null
  window.removeEventListener('pointermove', handleDrag)
  project.value.updatedAt = new Date().toISOString()
}

async function exportPdf() {
  isExporting.value = true
  errorMessage.value = ''

  try {
    const bytes = await exportProjectToPdf(props.src, project.value)
    downloadPdfBytes(bytes, props.downloadFilename)
    emit('exported', {
      bytes,
      project: project.value
    })
  }
  catch (caught) {
    const error = caught instanceof Error ? caught : new Error(String(caught))
    errorMessage.value = error.message
    emit('error', error)
  }
  finally {
    isExporting.value = false
  }
}

function createProject(): PdfProject {
  const now = new Date().toISOString()

  return {
    id: makeId('project'),
    pages: [],
    createdAt: now,
    updatedAt: now
  }
}
</script>

<template>
  <div class="nuxt-pdf-editor">
    <div class="nuxt-pdf-editor-toolbar">
      <button
        type="button"
        :disabled="pageNumber <= 1"
        @click="previousPage"
      >
        Precedent
      </button>
      <span>{{ pageNumber }} / {{ pageCount || '-' }}</span>
      <button
        type="button"
        :disabled="pageNumber >= pageCount"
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
        @click="addText"
      >
        Texte
      </button>
      <button
        type="button"
        @click="addRectangle"
      >
        Rectangle
      </button>
      <button
        type="button"
        :disabled="!selectedElement"
        @click="removeSelected"
      >
        Supprimer
      </button>
      <button
        type="button"
        :disabled="isExporting"
        @click="exportPdf"
      >
        {{ isExporting ? 'Export...' : 'Exporter' }}
      </button>
    </div>

    <div class="nuxt-pdf-editor-layout">
      <div class="nuxt-pdf-editor-stage">
        <p
          v-if="isLoading"
          class="nuxt-pdf-editor-state"
        >
          Chargement du PDF...
        </p>
        <p
          v-else-if="errorMessage"
          class="nuxt-pdf-editor-state nuxt-pdf-editor-state-error"
        >
          {{ errorMessage }}
        </p>
        <div
          v-show="!isLoading && !errorMessage"
          class="nuxt-pdf-editor-page"
          :style="{ width: `${pageSize.width}px`, height: `${pageSize.height}px` }"
        >
          <canvas
            ref="canvasRef"
            class="nuxt-pdf-editor-canvas"
          />
          <button
            v-for="element in sortedElements"
            :key="element.id"
            type="button"
            class="nuxt-pdf-editor-element"
            :class="{
              'is-selected': element.id === selectedElementId,
              'is-rectangle': element.type === 'rectangle'
            }"
            :style="elementStyle(element)"
            @pointerdown.prevent="startDrag($event, element)"
          >
            <span
              v-if="element.type === 'text'"
              :style="{
                color: element.color,
                fontSize: `${element.fontSize * scaleValue}px`,
                fontWeight: element.fontWeight
              }"
            >
              {{ element.text }}
            </span>
          </button>
        </div>
      </div>

      <aside class="nuxt-pdf-editor-panel">
        <template v-if="selectedElement">
          <h2>Proprietes</h2>
          <label>
            X
            <input
              type="number"
              :value="Math.round(selectedElement.x)"
              @input="updateSelected({ x: Number(($event.target as HTMLInputElement).value) })"
            >
          </label>
          <label>
            Y
            <input
              type="number"
              :value="Math.round(selectedElement.y)"
              @input="updateSelected({ y: Number(($event.target as HTMLInputElement).value) })"
            >
          </label>
          <label>
            Largeur
            <input
              type="number"
              :value="Math.round(selectedElement.width)"
              @input="updateSelected({ width: Number(($event.target as HTMLInputElement).value) })"
            >
          </label>
          <label>
            Hauteur
            <input
              type="number"
              :value="Math.round(selectedElement.height)"
              @input="updateSelected({ height: Number(($event.target as HTMLInputElement).value) })"
            >
          </label>
          <label v-if="selectedElement.type === 'text'">
            Texte
            <textarea
              :value="selectedElement.text"
              rows="4"
              @input="updateSelected({ text: ($event.target as HTMLTextAreaElement).value })"
            />
          </label>
          <label v-if="selectedElement.type === 'text'">
            Taille
            <input
              type="number"
              :value="selectedElement.fontSize"
              @input="updateSelected({ fontSize: Number(($event.target as HTMLInputElement).value) })"
            >
          </label>
          <label v-if="selectedElement.type === 'text'">
            Couleur
            <input
              type="color"
              :value="selectedElement.color"
              @input="updateSelected({ color: ($event.target as HTMLInputElement).value })"
            >
          </label>
          <label v-if="selectedElement.type === 'rectangle'">
            Fond
            <input
              type="color"
              :value="selectedElement.fill"
              @input="updateSelected({ fill: ($event.target as HTMLInputElement).value })"
            >
          </label>
          <label>
            Opacite
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              :value="selectedElement.opacity ?? 1"
              @input="updateSelected({ opacity: Number(($event.target as HTMLInputElement).value) })"
            >
          </label>
        </template>
        <p v-else>
          Selectionne un element pour modifier ses proprietes.
        </p>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.nuxt-pdf-editor {
  display: grid;
  gap: 12px;
  color: #111827;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.nuxt-pdf-editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #ffffff;
}

.nuxt-pdf-editor-toolbar button {
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #f8fafc;
  color: #0f172a;
  cursor: pointer;
}

.nuxt-pdf-editor-toolbar button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.nuxt-pdf-editor-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 12px;
}

.nuxt-pdf-editor-stage {
  min-height: 500px;
  overflow: auto;
  padding: 18px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #f3f4f6;
}

.nuxt-pdf-editor-page {
  position: relative;
  margin: 0 auto;
  background: #ffffff;
  box-shadow: 0 14px 40px rgb(15 23 42 / 18%);
}

.nuxt-pdf-editor-canvas {
  position: absolute;
  inset: 0;
  display: block;
}

.nuxt-pdf-editor-element {
  position: absolute;
  display: flex;
  align-items: center;
  overflow: hidden;
  padding: 0;
  border: 1px dashed transparent;
  background: transparent;
  text-align: left;
  cursor: move;
}

.nuxt-pdf-editor-element.is-selected {
  border-color: #2563eb;
  outline: 2px solid rgb(37 99 235 / 18%);
}

.nuxt-pdf-editor-element.is-rectangle {
  background: rgb(254 243 199 / 60%);
}

.nuxt-pdf-editor-panel {
  display: grid;
  align-content: start;
  gap: 10px;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #ffffff;
}

.nuxt-pdf-editor-panel h2 {
  margin: 0 0 4px;
  font-size: 15px;
}

.nuxt-pdf-editor-panel label {
  display: grid;
  gap: 4px;
  font-size: 12px;
  color: #475569;
}

.nuxt-pdf-editor-panel input,
.nuxt-pdf-editor-panel textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 7px;
  color: #111827;
}

.nuxt-pdf-editor-state {
  margin: 0;
  padding: 18px;
  text-align: center;
  color: #475569;
}

.nuxt-pdf-editor-state-error {
  color: #b91c1c;
}

@media (max-width: 860px) {
  .nuxt-pdf-editor-layout {
    grid-template-columns: 1fr;
  }
}
</style>
