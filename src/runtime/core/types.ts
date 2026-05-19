export type PdfSource = string | ArrayBuffer | Uint8Array

export interface PdfMargin {
  top: number
  right: number
  bottom: number
  left: number
}

export interface PdfMetadata {
  title?: string
  author?: string
  subject?: string
  keywords?: string[]
  creator?: string
}

export type PdfGenerateStyle = 'minimal' | 'modern' | 'classic' | 'invoice'

export type PdfBlock =
  | {
    type: 'heading'
    text: string
  }
  | {
    type: 'paragraph'
    text: string
  }
  | {
    type: 'label-value'
    label: string
    value: string
  }
  | {
    type: 'table'
    columns: string[]
    rows: Array<Array<string | number>>
  }
  | {
    type: 'spacer'
    size?: number
  }

export interface PdfGenerateRequest {
  title: string
  subtitle?: string
  style?: PdfGenerateStyle
  metadata?: PdfMetadata
  margin?: Partial<PdfMargin>
  blocks?: PdfBlock[]
}

export interface PdfProject {
  id: string
  source?: PdfSource
  pages: PdfProjectPage[]
  metadata?: PdfMetadata
  createdAt: string
  updatedAt: string
}

export interface PdfProjectPage {
  pageIndex: number
  width: number
  height: number
  rotation: 0 | 90 | 180 | 270
  elements: PdfOverlayElement[]
}

export type PdfOverlayElement = PdfTextElement | PdfRectangleElement

export interface PdfBaseElement {
  id: string
  pageIndex: number
  x: number
  y: number
  width: number
  height: number
  rotation?: number
  opacity?: number
  locked?: boolean
  zIndex: number
}

export interface PdfTextElement extends PdfBaseElement {
  type: 'text'
  text: string
  fontFamily?: 'Helvetica' | 'TimesRoman' | 'Courier'
  fontSize: number
  fontWeight?: 'normal' | 'bold'
  color: string
  align?: 'left' | 'center' | 'right'
}

export interface PdfRectangleElement extends PdfBaseElement {
  type: 'rectangle'
  fill?: string
  stroke?: string
  strokeWidth?: number
}
