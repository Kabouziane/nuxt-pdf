import { defineEventHandler, readBody } from 'h3'
import { createStyledPdf } from '../../core/styled-document'
import type { PdfGenerateRequest } from '../../core/types'

export default defineEventHandler(async (event) => {
  const body = await readBody<PdfGenerateRequest>(event)
  const bytes = await createStyledPdf(body)
  const filename = sanitizeFilename(`${body.title || 'document'}.pdf`)

  return new Response(bytes, {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${filename}"`,
      'cache-control': 'no-store'
    }
  })
})

function sanitizeFilename(filename: string) {
  return filename
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}
