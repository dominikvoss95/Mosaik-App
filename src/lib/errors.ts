import { de } from '@/content/de'
import { BackupError, ImageDecodeError, ImageLimitError, StorageFullError } from '@/data/errors'

export function errorText(error: unknown): string {
  if (error instanceof ImageLimitError) return de.errors.imageLimit
  if (error instanceof StorageFullError) return de.errors.storage
  if (error instanceof ImageDecodeError) return de.errors.decode
  if (error instanceof BackupError) return de.errors.backup[error.code]
  return de.errors.generic
}
