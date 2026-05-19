import {
  degrees,
  PDFDocument,
  StandardFonts,
  type PDFFont
} from 'pdf-lib'
import { hexToRgb } from './colors'
import { readPdfSource } from './source'
import type { PdfOverlayElement, PdfProject, PdfSource } from './types'

export async function exportProjectToPdf(source: PdfSource, project: PdfProject): Promise<Uint8Array> {
  const bytes = await readPdfSource(source)
  const pdf = await PDFDocument.load(bytes, {
    ignoreEncryption: false
  })

  const fonts = {
    Helvetica: await pdf.embedFont(StandardFonts.Helvetica),
    HelveticaBold: await pdf.embedFont(StandardFonts.HelveticaBold),
    TimesRoman: await pdf.embedFont(StandardFonts.TimesRoman),
    Courier: await pdf.embedFont(StandardFonts.Courier)
  }

  for (const projectPage of project.pages) {
    const page = pdf.getPage(projectPage.pageIndex)
    const { height } = page.getSize()
    const sorted = [...projectPage.elements].sort((a, b) => a.zIndex - b.zIndex)

    for (const element of sorted) {
      if (element.type === 'text') {
        const font = resolveTextFont(element, fonts)
        page.drawText(element.text, {
          x: element.x,
          y: height - element.y - element.height + Math.max(2, element.height - element.fontSize),
          size: element.fontSize,
          font,
          color: hexToRgb(element.color),
          rotate: degrees(element.rotation ?? 0),
          opacity: element.opacity ?? 1
        })
        continue
      }

      drawRectangleElement(page, element, height)
    }
  }

  return pdf.save()
}

function resolveTextFont(element: Extract<PdfOverlayElement, { type: 'text' }>, fonts: {
  Helvetica: PDFFont
  HelveticaBold: PDFFont
  TimesRoman: PDFFont
  Courier: PDFFont
}): PDFFont {
  if (element.fontFamily === 'Courier') {
    return fonts.Courier
  }

  if (element.fontFamily === 'TimesRoman') {
    return fonts.TimesRoman
  }

  return element.fontWeight === 'bold' ? fonts.HelveticaBold : fonts.Helvetica
}

function drawRectangleElement(
  page: ReturnType<PDFDocument['getPage']>,
  element: Extract<PdfOverlayElement, { type: 'rectangle' }>,
  pageHeight: number
) {
  page.drawRectangle({
    x: element.x,
    y: pageHeight - element.y - element.height,
    width: element.width,
    height: element.height,
    color: element.fill ? hexToRgb(element.fill) : undefined,
    borderColor: element.stroke ? hexToRgb(element.stroke) : undefined,
    borderWidth: element.strokeWidth ?? 1,
    rotate: degrees(element.rotation ?? 0),
    opacity: element.opacity ?? 1
  })
}
