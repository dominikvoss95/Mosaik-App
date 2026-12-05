export type BackupCode = 'not-ours' | 'newer' | 'invalid' | 'incomplete' | 'missing-blob'

export class BackupError extends Error {
  readonly code: BackupCode
  constructor(code: BackupCode) {
    super(code)
    this.name = 'BackupError'
    this.code = code
  }
}

export class ImageLimitError extends Error {
  constructor() {
    super('IMAGE_LIMIT')
    this.name = 'ImageLimitError'
  }
}

export class StorageFullError extends Error {
  constructor() {
    super('STORAGE_FULL')
    this.name = 'StorageFullError'
  }
}

export class ImageDecodeError extends Error {
  constructor() {
    super('IMAGE_DECODE')
    this.name = 'ImageDecodeError'
  }
}

export function isQuotaError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const name = 'name' in error ? String(error.name) : ''
  const message = 'message' in error ? String(error.message) : ''
  return name === 'QuotaExceededError' || /quota/i.test(message)
}
