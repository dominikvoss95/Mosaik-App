import Dexie, { type Table } from 'dexie'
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

/**
 * Schema 1. Jede Entität trägt eine ULID, createdAt, updatedAt und deletedAt,
 * damit ein späterer Abgleich (letzter Schreibzugriff gewinnt) ohne Migration der IDs auskommt.
 * Neue Felder kommen als Version 2 mit einer Upgrade-Funktion dazu, nicht durch stilles Überschreiben.
 */
export class LebensmosaikDB extends Dexie {
  categories!: Table<Category, string>
  beliefs!: Table<Belief, string>
  visions!: Table<Vision, string>
  purposes!: Table<Purpose, string>
  actions!: Table<Action, string>
  images!: Table<ImageAsset, string>
  blobs!: Table<BlobRecord, string>
  shadowWorks!: Table<ShadowWork, string>
  checkIns!: Table<CheckIn, string>
  sessions!: Table<PracticeSession, string>
  meta!: Table<Meta, string>

  constructor(name: string) {
    super(name)
    this.version(1).stores({
      categories: 'id, &key, order, updatedAt',
      beliefs: 'id, categoryId, sourceShadowWorkId, updatedAt',
      visions: 'id, categoryId, updatedAt',
      purposes: 'id, categoryId, updatedAt',
      actions: 'id, categoryId, order, updatedAt',
      images: 'id, categoryId, order, updatedAt',
      blobs: 'id',
      shadowWorks: 'id, figureKey, status, updatedAt',
      checkIns: 'id, date, updatedAt',
      sessions: 'id, practiceKey, updatedAt',
      meta: 'id',
    })
  }
}

export const DB_TABLES = [
  'categories',
  'beliefs',
  'visions',
  'purposes',
  'actions',
  'images',
  'blobs',
  'shadowWorks',
  'checkIns',
  'sessions',
  'meta',
] as const
