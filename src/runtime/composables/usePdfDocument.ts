import { ref, shallowRef } from 'vue'
import { readPdfSource } from '../core/source'
import type { PdfSource } from '../core/types'

export function usePdfDocument() {
  const bytes = shallowRef<Uint8Array | null>(null)
  const objectUrl = ref<string | null>(null)
  const isLoading = ref(false)
  const error = ref<Error | null>(null)

  async function load(source: PdfSource) {
    cleanup()
    isLoading.value = true
    error.value = null

    try {
      bytes.value = await readPdfSource(source)
      objectUrl.value = URL.createObjectURL(new Blob([toArrayBuffer(bytes.value)], {
        type: 'application/pdf'
      }))
      return bytes.value
    }
    catch (caught) {
      error.value = caught instanceof Error ? caught : new Error(String(caught))
      throw error.value
    }
    finally {
      isLoading.value = false
    }
  }

  function cleanup() {
    if (objectUrl.value) {
      URL.revokeObjectURL(objectUrl.value)
    }

    objectUrl.value = null
    bytes.value = null
  }

  return {
    bytes,
    objectUrl,
    isLoading,
    error,
    load,
    cleanup
  }
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}
