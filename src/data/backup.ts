import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { SCHEMA_VERSION } from '@/version'
import { asArrayBuffer } from './bytes'
import { BackupError } from './errors'
import type {
  Action,
  Belief,
  BlobRecord,
  Category,
  CheckIn,
  ImageAsset,
  Meta,
  PracticeSession,
  Purpose,
  ShadowWork,
  Vision,
} from './types'

export interface BackupFile {
  app: 'lebensmosaik'
  schemaVersion: number
  exportedAt: string
  includesSensitive: boolean
  categories: Category[]
  beliefs: Belief[]
  visions: Vision[]
  purposes: Purpose[]
  actions: Action[]
  images: ImageAsset[]
  shadowWorks: ShadowWork[]
  checkIns: CheckIn[]
  sessions: PracticeSession[]
  meta: Meta
  blobMeta: { id: string; mime: string; createdAt: string }[]
}

const ARRAY_KEYS = [
  'categories',
  'beliefs',
  'visions',
  'purposes',
  'actions',
  'images',
  'shadowWorks',
  'checkIns',
  'sessions',
  'blobMeta',
] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function assertRows(_name: string, rows: unknown, idField = 'id') {
  if (!Array.isArray(rows)) throw new BackupError('incomplete')
  const seen = new Set<string>()
  for (const row of rows) {
    if (!isRecord(row) || typeof row[idField] !== 'string' || !row[idField]) throw new BackupError('incomplete')
    if (seen.has(row[idField] as string)) throw new BackupError('invalid')
    seen.add(row[idField] as string)
  }
}

export function assertBackupFile(value: unknown): BackupFile {
  if (!isRecord(value)) throw new BackupError('invalid')
  if (value.app !== 'lebensmosaik') throw new BackupError('not-ours')
  if (typeof value.schemaVersion !== 'number') throw new BackupError('invalid')
  if (value.schemaVersion > SCHEMA_VERSION) throw new BackupError('newer')
  if (value.schemaVersion < 1) throw new BackupError('invalid')
  for (const key of ARRAY_KEYS) assertRows(key, value[key])
  if (!isRecord(value.meta) || value.meta.id !== 'app') throw new BackupError('incomplete')
  const categories = value.categories as Category[]
  const keys = new Set<string>()
  for (const category of categories) {
    if (!category.key || keys.has(category.key)) throw new BackupError('invalid')
    keys.add(category.key)
  }
  return value as unknown as BackupFile
}

export function encodeBackup(file: BackupFile, blobs: BlobRecord[]): Uint8Array {
  const entries: Record<string, Uint8Array> = {
    'lebensmosaik.json': strToU8(JSON.stringify(file)),
  }
  for (const blob of blobs) {
    entries[`blobs/${blob.id}.bin`] = new Uint8Array(blob.data)
    entries[`blobs/${blob.id}.thumb.bin`] = new Uint8Array(blob.thumb)
  }
  return zipSync(entries, { level: 6 })
}

export async function decodeBackup(bytes: Uint8Array): Promise<{ file: BackupFile; blobs: BlobRecord[] }> {
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(bytes)
  } catch {
    throw new BackupError('invalid')
  }
  const jsonName = Object.keys(files).find((name) => name.endsWith('lebensmosaik.json'))
  if (!jsonName) throw new BackupError('invalid')
  let parsed: unknown
  try {
    parsed = JSON.parse(strFromU8(files[jsonName]!))
  } catch {
    throw new BackupError('invalid')
  }
  const file = assertBackupFile(parsed)
  const blobs: BlobRecord[] = []
  for (const meta of file.blobMeta) {
    const data = files[`blobs/${meta.id}.bin`]
    const thumb = files[`blobs/${meta.id}.thumb.bin`]
    if (!data || !thumb) throw new BackupError('missing-blob')
    blobs.push({
      id: meta.id,
      mime: meta.mime || 'image/webp',
      data: await asArrayBuffer(data),
      thumb: await asArrayBuffer(thumb),
      createdAt: meta.createdAt,
    })
  }
  const referenced = new Set(file.images.map((image) => image.blobId).filter((id): id is string => !!id))
  for (const id of referenced) {
    if (!file.blobMeta.some((meta) => meta.id === id)) throw new BackupError('missing-blob')
  }
  return { file, blobs }
}
