import type { PdfSource } from './types'

export async function readPdfSource(source: PdfSource): Promise<Uint8Array> {
  if (typeof source === 'string') {
    const response = await fetch(source)

    if (!response.ok) {
      throw new Error(`Unable to load PDF source: ${response.status} ${response.statusText}`)
    }

    return new Uint8Array(await response.arrayBuffer())
  }

  if (source instanceof Uint8Array) {
    return source
  }

  return new Uint8Array(source)
}

export function makeId(prefix = 'pdf'): string {
  const random = Math.random().toString(36).slice(2, 10)
  return `${prefix}-${Date.now().toString(36)}-${random}`
}
