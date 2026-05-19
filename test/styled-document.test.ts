import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { createStyledPdf } from '../src/runtime/core/styled-document'

describe('createStyledPdf', () => {
  it('generates a valid PDF from structured blocks', async () => {
    const bytes = await createStyledPdf({
      title: 'Facture test',
      subtitle: 'Generation nuxt-pdf',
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
    })

    expect(bytes.byteLength).toBeGreaterThan(800)

    const pdf = await PDFDocument.load(bytes)
    expect(pdf.getPageCount()).toBe(1)
    expect(pdf.getTitle()).toBe('Facture test')
  })
})
