import { computed, ref } from 'vue'
import { exportProjectToPdf } from '../core/pdf-export'
import { downloadPdfBytes } from '../core/styled-document'
import { makeId } from '../core/source'
import type {
  PdfOverlayElement,
  PdfProject,
  PdfProjectPage,
  PdfRectangleElement,
  PdfSource,
  PdfTextElement
} from '../core/types'

export function usePdfEditor(initialProject?: PdfProject) {
  const project = ref<PdfProject>(initialProject ?? createEmptyProject())
  const selectedElementId = ref<string | null>(null)
  const selectedElement = computed(() => {
    for (const page of project.value.pages) {
      const element = page.elements.find(item => item.id === selectedElementId.value)
      if (element) {
        return element
      }
    }

    return null
  })

  function ensurePage(page: Omit<PdfProjectPage, 'elements'>) {
    const existing = project.value.pages.find(item => item.pageIndex === page.pageIndex)

    if (existing) {
      existing.width = page.width
      existing.height = page.height
      existing.rotation = page.rotation
      return existing
    }

    const next: PdfProjectPage = {
      ...page,
      elements: []
    }
    project.value.pages.push(next)
    return next
  }

  function addText(pageIndex: number, input: Partial<PdfTextElement> = {}) {
    const page = project.value.pages.find(item => item.pageIndex === pageIndex)

    if (!page) {
      throw new Error(`Page ${pageIndex} is not registered in the PDF project.`)
    }

    const element: PdfTextElement = {
      id: makeId('text'),
      type: 'text',
      pageIndex,
      x: input.x ?? 72,
      y: input.y ?? 72,
      width: input.width ?? 180,
      height: input.height ?? 34,
      zIndex: input.zIndex ?? nextZIndex(page),
      text: input.text ?? 'Nouveau texte',
      fontFamily: input.fontFamily ?? 'Helvetica',
      fontSize: input.fontSize ?? 18,
      fontWeight: input.fontWeight ?? 'normal',
      color: input.color ?? '#111827',
      opacity: input.opacity ?? 1,
      rotation: input.rotation ?? 0,
      locked: input.locked ?? false,
      align: input.align ?? 'left'
    }

    page.elements.push(element)
    touchProject(project.value)
    selectedElementId.value = element.id
    return element
  }

  function addRectangle(pageIndex: number, input: Partial<PdfRectangleElement> = {}) {
    const page = project.value.pages.find(item => item.pageIndex === pageIndex)

    if (!page) {
      throw new Error(`Page ${pageIndex} is not registered in the PDF project.`)
    }

    const element: PdfRectangleElement = {
      id: makeId('rect'),
      type: 'rectangle',
      pageIndex,
      x: input.x ?? 96,
      y: input.y ?? 96,
      width: input.width ?? 140,
      height: input.height ?? 72,
      zIndex: input.zIndex ?? nextZIndex(page),
      fill: input.fill ?? '#fef3c7',
      stroke: input.stroke ?? '#d97706',
      strokeWidth: input.strokeWidth ?? 1,
      opacity: input.opacity ?? 0.6,
      rotation: input.rotation ?? 0,
      locked: input.locked ?? false
    }

    page.elements.push(element)
    touchProject(project.value)
    selectedElementId.value = element.id
    return element
  }

  function updateElement(id: string, patch: Partial<PdfOverlayElement>) {
    const element = findElement(id)

    if (!element || element.locked) {
      return null
    }

    Object.assign(element, patch)
    touchProject(project.value)
    return element
  }

  function removeElement(id: string) {
    for (const page of project.value.pages) {
      const index = page.elements.findIndex(item => item.id === id)

      if (index !== -1) {
        page.elements.splice(index, 1)
        touchProject(project.value)

        if (selectedElementId.value === id) {
          selectedElementId.value = null
        }

        return true
      }
    }

    return false
  }

  function findElement(id: string) {
    for (const page of project.value.pages) {
      const element = page.elements.find(item => item.id === id)

      if (element) {
        return element
      }
    }

    return null
  }

  async function exportPdf(source: PdfSource, filename?: string) {
    const bytes = await exportProjectToPdf(source, project.value)

    if (filename) {
      downloadPdfBytes(bytes, filename)
    }

    return bytes
  }

  return {
    project,
    selectedElement,
    selectedElementId,
    ensurePage,
    addText,
    addRectangle,
    updateElement,
    removeElement,
    findElement,
    exportPdf
  }
}

function createEmptyProject(): PdfProject {
  const now = new Date().toISOString()

  return {
    id: makeId('project'),
    pages: [],
    createdAt: now,
    updatedAt: now
  }
}

function touchProject(project: PdfProject) {
  project.updatedAt = new Date().toISOString()
}

function nextZIndex(page: PdfProjectPage) {
  return page.elements.reduce((highest, element) => Math.max(highest, element.zIndex), 0) + 1
}
