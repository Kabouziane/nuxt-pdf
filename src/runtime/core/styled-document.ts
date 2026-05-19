import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage
} from 'pdf-lib'
import { hexToRgb } from './colors'
import type { PdfBlock, PdfGenerateRequest, PdfGenerateStyle, PdfMargin } from './types'

const A4 = {
  width: 595.28,
  height: 841.89
}

const defaultMargin: PdfMargin = {
  top: 56,
  right: 48,
  bottom: 56,
  left: 48
}

const palettes: Record<PdfGenerateStyle, {
  accent: string
  title: string
  body: string
  muted: string
  line: string
}> = {
  minimal: {
    accent: '#111827',
    title: '#111827',
    body: '#1f2937',
    muted: '#6b7280',
    line: '#e5e7eb'
  },
  modern: {
    accent: '#0f766e',
    title: '#0f172a',
    body: '#1e293b',
    muted: '#64748b',
    line: '#ccfbf1'
  },
  classic: {
    accent: '#1d4ed8',
    title: '#111827',
    body: '#374151',
    muted: '#6b7280',
    line: '#dbeafe'
  },
  invoice: {
    accent: '#7c2d12',
    title: '#111827',
    body: '#1f2937',
    muted: '#6b7280',
    line: '#fed7aa'
  }
}

export async function createStyledPdf(input: PdfGenerateRequest): Promise<Uint8Array> {
  const request = normalizeRequest(input)
  const pdf = await PDFDocument.create()
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const mono = await pdf.embedFont(StandardFonts.Courier)
  const palette = palettes[request.style ?? 'modern']
  const margin = {
    ...defaultMargin,
    ...request.margin
  }

  applyMetadata(pdf, request)

  let page = pdf.addPage([A4.width, A4.height])
  let cursorY = A4.height - margin.top

  const contentWidth = A4.width - margin.left - margin.right

  function ensureSpace(height: number) {
    if (cursorY - height >= margin.bottom) {
      return
    }

    page = pdf.addPage([A4.width, A4.height])
    cursorY = A4.height - margin.top
  }

  function drawText(text: string, options: {
    x?: number
    y?: number
    size: number
    font?: PDFFont
    color?: string
    maxWidth?: number
    lineHeight?: number
  }) {
    const font = options.font ?? regular
    const lineHeight = options.lineHeight ?? options.size * 1.35
    const lines = wrapText(text, font, options.size, options.maxWidth ?? contentWidth)

    for (const line of lines) {
      page.drawText(line, {
        x: options.x ?? margin.left,
        y: options.y ?? cursorY,
        size: options.size,
        font,
        color: hexToRgb(options.color ?? palette.body)
      })

      if (options.y === undefined) {
        cursorY -= lineHeight
      }
    }
  }

  if (request.style === 'modern') {
    page.drawRectangle({
      x: 0,
      y: A4.height - 20,
      width: A4.width,
      height: 20,
      color: hexToRgb(palette.accent)
    })
  }

  drawText(request.title, {
    size: 28,
    font: bold,
    color: palette.title,
    lineHeight: 36
  })

  if (request.subtitle) {
    cursorY -= 4
    drawText(request.subtitle, {
      size: 12,
      color: palette.muted,
      lineHeight: 18
    })
  }

  cursorY -= 18
  page.drawLine({
    start: { x: margin.left, y: cursorY },
    end: { x: A4.width - margin.right, y: cursorY },
    thickness: 1,
    color: hexToRgb(palette.line)
  })
  cursorY -= 26

  for (const block of request.blocks ?? []) {
    if (block.type === 'heading') {
      ensureSpace(44)
      drawText(block.text, {
        size: 16,
        font: bold,
        color: palette.title,
        lineHeight: 24
      })
      cursorY -= 4
      continue
    }

    if (block.type === 'paragraph') {
      ensureSpace(70)
      drawText(block.text, {
        size: 10.5,
        color: palette.body,
        lineHeight: 15
      })
      cursorY -= 10
      continue
    }

    if (block.type === 'label-value') {
      ensureSpace(28)
      page.drawText(block.label, {
        x: margin.left,
        y: cursorY,
        size: 9,
        font: bold,
        color: hexToRgb(palette.muted)
      })
      page.drawText(block.value, {
        x: margin.left + 150,
        y: cursorY,
        size: 10,
        font: regular,
        color: hexToRgb(palette.body)
      })
      cursorY -= 22
      continue
    }

    if (block.type === 'table') {
      cursorY = drawTable({
        page,
        block,
        cursorY,
        margin,
        contentWidth,
        regular,
        bold,
        mono,
        palette,
        ensureSpace
      })
      cursorY -= 14
      continue
    }

    cursorY -= block.size ?? 18
  }

  addPageNumbers(pdf.getPages(), regular, palette.muted)

  return pdf.save()
}

export function makePdfBlob(bytes: Uint8Array): Blob {
  return new Blob([toArrayBuffer(bytes)], {
    type: 'application/pdf'
  })
}

export function makePdfObjectUrl(bytes: Uint8Array): string {
  return URL.createObjectURL(makePdfBlob(bytes))
}

export function downloadPdfBytes(bytes: Uint8Array, filename = 'document.pdf') {
  const url = makePdfObjectUrl(bytes)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function normalizeRequest(input: PdfGenerateRequest): PdfGenerateRequest {
  return {
    ...input,
    title: input.title?.trim() || 'Document PDF',
    style: input.style ?? 'modern',
    blocks: input.blocks ?? []
  }
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}

function applyMetadata(pdf: PDFDocument, request: PdfGenerateRequest) {
  const metadata = request.metadata ?? {}

  pdf.setTitle(metadata.title ?? request.title)
  pdf.setAuthor(metadata.author ?? 'nuxt-pdf')
  pdf.setCreator(metadata.creator ?? 'nuxt-pdf')

  if (metadata.subject) {
    pdf.setSubject(metadata.subject)
  }

  if (metadata.keywords?.length) {
    pdf.setKeywords(metadata.keywords)
  }
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    const width = font.widthOfTextAtSize(candidate, size)

    if (width <= maxWidth || !current) {
      current = candidate
      continue
    }

    lines.push(current)
    current = word
  }

  if (current) {
    lines.push(current)
  }

  return lines.length ? lines : ['']
}

function drawTable(options: {
  page: PDFPage
  block: Extract<PdfBlock, { type: 'table' }>
  cursorY: number
  margin: PdfMargin
  contentWidth: number
  regular: PDFFont
  bold: PDFFont
  mono: PDFFont
  palette: typeof palettes[PdfGenerateStyle]
  ensureSpace: (height: number) => void
}): number {
  const rowHeight = 24
  const columnWidth = options.contentWidth / Math.max(options.block.columns.length, 1)
  let cursorY = options.cursorY

  options.ensureSpace(rowHeight * 2)
  drawTableRow({
    ...options,
    values: options.block.columns,
    cursorY,
    columnWidth,
    font: options.bold,
    background: options.palette.line
  })
  cursorY -= rowHeight

  for (const row of options.block.rows) {
    options.ensureSpace(rowHeight)
    drawTableRow({
      ...options,
      values: row.map(String),
      cursorY,
      columnWidth,
      font: options.regular
    })
    cursorY -= rowHeight
  }

  return cursorY
}

function drawTableRow(options: {
  page: PDFPage
  values: string[]
  cursorY: number
  margin: PdfMargin
  columnWidth: number
  regular: PDFFont
  bold: PDFFont
  mono: PDFFont
  palette: typeof palettes[PdfGenerateStyle]
  font: PDFFont
  background?: string
}) {
  if (options.background) {
    options.page.drawRectangle({
      x: options.margin.left,
      y: options.cursorY - 7,
      width: options.columnWidth * options.values.length,
      height: 22,
      color: hexToRgb(options.background)
    })
  }

  options.values.forEach((value, index) => {
    const text = value.length > 38 ? `${value.slice(0, 35)}...` : value
    options.page.drawText(text, {
      x: options.margin.left + index * options.columnWidth + 6,
      y: options.cursorY,
      size: 9,
      font: options.font,
      color: hexToRgb(options.palette.body)
    })
  })
}

function addPageNumbers(pages: PDFPage[], font: PDFFont, color: string) {
  pages.forEach((page, index) => {
    const label = `${index + 1} / ${pages.length}`
    const { width } = page.getSize()

    page.drawText(label, {
      x: width - 72,
      y: 28,
      size: 8,
      font,
      color: hexToRgb(color, rgb(0.4, 0.4, 0.4))
    })
  })
}
