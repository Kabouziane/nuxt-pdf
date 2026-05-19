import { rgb, type RGB } from 'pdf-lib'

export function hexToRgb(hex: string, fallback: RGB = rgb(0, 0, 0)): RGB {
  const normalized = hex.trim().replace('#', '')

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return fallback
  }

  const value = Number.parseInt(normalized, 16)
  const red = (value >> 16) & 255
  const green = (value >> 8) & 255
  const blue = value & 255

  return rgb(red / 255, green / 255, blue / 255)
}

export function readableHex(hex: string, fallback = '#111827'): string {
  const normalized = hex.trim()
  return /^#[0-9a-fA-F]{6}$/.test(normalized) ? normalized : fallback
}
