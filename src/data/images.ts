import { ImageDecodeError } from './errors'
import type { EncodedImage } from './types'

const MAX_EDGE = 1600
const THUMB_EDGE = 400
const QUALITY = 0.82
const MAX_BYTES = 25 * 1024 * 1024

let webp: boolean | null = null

function supportsWebp(): boolean {
  if (webp !== null) return webp
  if (typeof document === 'undefined') return false
  const canvas = document.createElement('canvas')
  webp = canvas.toDataURL('image/webp').startsWith('data:image/webp')
  return webp
}

function render(
  bitmap: ImageBitmap,
  maxEdge: number,
  mime: string,
  quality: number,
): Promise<{ buffer: ArrayBuffer; width: number; height: number }> {
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new ImageDecodeError()
  context.drawImage(bitmap, 0, 0, width, height)
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new ImageDecodeError())
          return
        }
        void blob.arrayBuffer().then((buffer) => resolve({ buffer, width, height })).catch(() => reject(new ImageDecodeError()))
      },
      mime,
      quality,
    )
  })
}

export async function compressImage(file: File): Promise<EncodedImage> {
  if (file.size > MAX_BYTES) throw new ImageDecodeError()
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new ImageDecodeError()
  }
  try {
    const mime = supportsWebp() ? 'image/webp' : 'image/jpeg'
    const full = await render(bitmap, MAX_EDGE, mime, QUALITY)
    const thumb = await render(bitmap, THUMB_EDGE, mime, 0.8)
    return { data: full.buffer, thumb: thumb.buffer, mime, width: full.width, height: full.height }
  } finally {
    bitmap.close()
  }
}

export async function hashBytes(data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 32)
}

export function sampleUrl(path: string): string {
  return `${import.meta.env.BASE_URL}sample/${path}`
}
