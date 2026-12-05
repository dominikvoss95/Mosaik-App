export function toArrayBuffer(value: ArrayBuffer | Uint8Array | Blob): ArrayBuffer {
  if (value instanceof ArrayBuffer) return value
  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    throw new Error('Blob muss vorher gelesen werden')
  }
  const view = value as Uint8Array
  const copy = new Uint8Array(view.byteLength)
  copy.set(view)
  return copy.buffer
}

export async function asArrayBuffer(value: ArrayBuffer | Uint8Array | Blob): Promise<ArrayBuffer> {
  if (typeof Blob !== 'undefined' && value instanceof Blob) return value.arrayBuffer()
  return toArrayBuffer(value)
}

export function bytesEqual(a: ArrayBuffer, b: ArrayBuffer): boolean {
  const left = new Uint8Array(a)
  const right = new Uint8Array(b)
  if (left.length !== right.length) return false
  for (let i = 0; i < left.length; i += 1) if (left[i] !== right[i]) return false
  return true
}
