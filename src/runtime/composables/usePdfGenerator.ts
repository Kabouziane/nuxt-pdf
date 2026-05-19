import { useRuntimeConfig } from '#app'
import {
  createStyledPdf,
  downloadPdfBytes,
  makePdfObjectUrl
} from '../core/styled-document'
import type { PdfGenerateRequest } from '../core/types'

export function usePdfGenerator() {
  async function generate(request: PdfGenerateRequest) {
    return createStyledPdf(request)
  }

  async function previewUrl(request: PdfGenerateRequest) {
    const bytes = await generate(request)
    return makePdfObjectUrl(bytes)
  }

  async function download(request: PdfGenerateRequest, filename = 'document.pdf') {
    const bytes = await generate(request)
    downloadPdfBytes(bytes, filename)
    return bytes
  }

  async function generateOnServer(request: PdfGenerateRequest) {
    const config = useRuntimeConfig()
    const pdfConfig = config.public.pdf as { routePrefix?: string } | undefined
    const routePrefix = pdfConfig?.routePrefix ?? '/api/_nuxt-pdf'

    const response = await fetch(`${routePrefix}/generate`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify(request)
    })

    if (!response.ok) {
      throw new Error(`PDF generation failed: ${response.status} ${response.statusText}`)
    }

    return response.blob()
  }

  return {
    generate,
    generateOnServer,
    previewUrl,
    download
  }
}
