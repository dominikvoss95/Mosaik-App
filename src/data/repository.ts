import { ulid } from 'ulid'
import { AREAS, MAX_IMAGES } from '@/content/catalog'
import { buildSample } from '@/content/sample'
import { SCHEMA_VERSION } from '@/version'
import { decodeBackup, encodeBackup, type BackupFile } from './backup'
import { asArrayBuffer } from './bytes'
import { LebensmosaikDB } from './db'
import { isQuotaError, StorageFullError, ImageLimitError } from './errors'
import { hashBytes } from './images'
import { localDate, nowIso } from './dates'
import type {
  Action,
  AppSnapshot,
  Belief,
  BridgeChoice,
  Cadence,
  Category,
  CheckInPatch,
  EncodedImage,
  Horizon,
  ImageAsset,
  Meta,
  ShadowWork,
  ThemePref,
} from './types'

/**
 * Die Oberfläche spricht nur mit diesem Repository.
 * Dahinter liegt heute IndexedDB. Ein späteres Sync-Repository kann dieselben Methoden
 * bedienen und über updatedAt / deletedAt abgleichen. Sensible Schatten-Texte sollen
 * dabei erst mit Ende-zu-Ende-Verschlüsselung oder gar nicht in eine Cloud.
 */
export interface Repository {
  ready(): Promise<void>
  snapshot(): Promise<AppSnapshot>
  subscribe(listener: () => void): () => void
  dispose(): Promise<void>
  updateCategory(id: string, patch: Partial<Pick<Category, 'title' | 'hidden' | 'order'>>): Promise<void>
  createBelief(categoryId: string): Promise<Belief>
  saveBelief(id: string, patch: { oldText: string; newText: string }): Promise<void>
  softDelete(kind: 'beliefs' | 'actions' | 'images' | 'shadowWorks', id: string): Promise<void>
  restore(kind: 'beliefs' | 'actions' | 'images' | 'shadowWorks', id: string): Promise<void>
  saveVision(categoryId: string, text: string, horizonYears: Horizon): Promise<void>
  savePurpose(categoryId: string, text: string): Promise<void>
  createAction(categoryId: string, text: string, cadence: Cadence): Promise<Action>
  saveAction(id: string, patch: Partial<Pick<Action, 'text' | 'cadence' | 'done'>>): Promise<void>
  reorder(kind: 'actions' | 'images', categoryId: string, orderedIds: string[]): Promise<void>
  addImage(categoryId: string, image: EncodedImage, caption?: string): Promise<ImageAsset>
  updateImage(id: string, patch: { caption?: string }): Promise<void>
  setCover(imageId: string): Promise<void>
  purgeBlobIfUnused(blobId: string | null): Promise<void>
  thumbUrl(blobId: string): Promise<string>
  fullUrl(blobId: string): Promise<string>
  saveCheckIn(date: string, patch: CheckInPatch): Promise<void>
  toggleStep(actionId: string, date: string): Promise<void>
  createShadowWork(figureKey: string | null): Promise<ShadowWork>
  updateShadowWork(id: string, patch: Partial<ShadowWork>): Promise<void>
  applyBridge(choice: BridgeChoice): Promise<Belief | null>
  recordPractice(practiceKey: string, startedAt: string, completed: boolean, durationSeconds: number): Promise<void>
  setTheme(theme: ThemePref): Promise<void>
  setReminder(time: string | null): Promise<void>
  completeOnboarding(): Promise<void>
  markBackup(): Promise<void>
  loadSample(): Promise<void>
  clearSample(): Promise<void>
  resetAll(): Promise<void>
  exportBackup(includeSensitive: boolean): Promise<Uint8Array>
  importBackup(bytes: Uint8Array): Promise<void>
  requestPersist(): Promise<boolean>
  storageEstimate(): Promise<{ usage: number | null; quota: number | null; persisted: boolean | null }>
}

type Deletable = 'beliefs' | 'actions' | 'images' | 'shadowWorks'

function alive<T extends { deletedAt: string | null }>(rows: T[]): T[] {
  return rows.filter((row) => !row.deletedAt)
}

function defaultMeta(now: string): Meta {
  return {
    id: 'app',
    schemaVersion: SCHEMA_VERSION,
    lastBackupAt: null,
    onboardingDone: false,
    sampleLoaded: false,
    theme: 'system',
    reminderTime: null,
    createdAt: now,
    updatedAt: now,
  }
}

function seedCategories(now: string): Category[] {
  return AREAS.map((area) => ({
    id: ulid(),
    key: area.key,
    title: area.title,
    prompt: area.prompt,
    order: area.order,
    hidden: false,
    accent: area.accent,
    isOverview: area.isOverview,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  }))
}

export class LocalRepository implements Repository {
  private db: LebensmosaikDB
  private listeners = new Set<() => void>()
  private opening: Promise<void> | null = null
  private urls = new Map<string, { full: string; thumb: string }>()

  constructor(name = 'lebensmosaik') {
    this.db = new LebensmosaikDB(name)
  }

  ready(): Promise<void> {
    if (!this.opening) this.opening = this.open()
    return this.opening
  }

  private async open() {
    await this.db.open()
    await this.db.transaction('rw', this.db.meta, this.db.categories, async () => {
      const meta = await this.db.meta.get('app')
      if (!meta) {
        const now = nowIso()
        await this.db.meta.add(defaultMeta(now))
        await this.db.categories.bulkAdd(seedCategories(now))
      }
    })
    await this.ensureCategories()
  }

  private async ensureCategories() {
    const existing = await this.db.categories.toArray()
    const keys = new Set(existing.map((category) => category.key))
    const now = nowIso()
    const missing = seedCategories(now).filter((category) => !keys.has(category.key))
    if (missing.length) await this.db.categories.bulkAdd(missing)
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private emit() {
    for (const listener of this.listeners) listener()
  }

  async dispose() {
    this.db.close()
    await this.db.delete()
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      for (const url of this.urls.values()) {
        if (url.full) URL.revokeObjectURL(url.full)
        if (url.thumb) URL.revokeObjectURL(url.thumb)
      }
    }
    this.urls.clear()
  }

  async snapshot(): Promise<AppSnapshot> {
    await this.ready()
    const [categories, beliefs, visions, purposes, actions, images, shadowWorks, checkIns, sessions, meta] =
      await Promise.all([
        this.db.categories.toArray(),
        this.db.beliefs.toArray(),
        this.db.visions.toArray(),
        this.db.purposes.toArray(),
        this.db.actions.toArray(),
        this.db.images.toArray(),
        this.db.shadowWorks.toArray(),
        this.db.checkIns.toArray(),
        this.db.sessions.toArray(),
        this.db.meta.get('app'),
      ])
    if (!meta) throw new Error('Meta fehlt')
    return {
      meta,
      categories: alive(categories).sort((a, b) => a.order - b.order),
      beliefs: alive(beliefs).sort((a, b) => a.order - b.order),
      visions: alive(visions),
      purposes: alive(purposes),
      actions: alive(actions).sort((a, b) => a.order - b.order),
      images: alive(images).sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt)),
      shadowWorks: alive(shadowWorks).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      checkIns: alive(checkIns),
      sessions: alive(sessions).sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
    }
  }

  private async allRows() {
    await this.ready()
    const [categories, beliefs, visions, purposes, actions, images, shadowWorks, checkIns, sessions, meta] =
      await Promise.all([
        this.db.categories.toArray(),
        this.db.beliefs.toArray(),
        this.db.visions.toArray(),
        this.db.purposes.toArray(),
        this.db.actions.toArray(),
        this.db.images.toArray(),
        this.db.shadowWorks.toArray(),
        this.db.checkIns.toArray(),
        this.db.sessions.toArray(),
        this.db.meta.get('app'),
      ])
    if (!meta) throw new Error('Meta fehlt')
    return { categories, beliefs, visions, purposes, actions, images, shadowWorks, checkIns, sessions, meta }
  }

  async updateCategory(id: string, patch: Partial<Pick<Category, 'title' | 'hidden' | 'order'>>) {
    const next = { ...patch }
    if (typeof next.title === 'string') next.title = next.title.trim() || undefined
    if (next.title === undefined) delete next.title
    await this.db.categories.update(id, { ...next, updatedAt: nowIso() })
    this.emit()
  }

  async createBelief(categoryId: string): Promise<Belief> {
    const rows = await this.db.beliefs.filter((row) => row.categoryId === categoryId && !row.deletedAt).toArray()
    const order = rows.reduce((max, row) => Math.max(max, row.order), -1) + 1
    const now = nowIso()
    const belief: Belief = {
      id: ulid(),
      categoryId,
      oldText: '',
      newText: '',
      sourceShadowWorkId: null,
      order,
      sample: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }
    await this.db.beliefs.add(belief)
    this.emit()
    return belief
  }

  async saveBelief(id: string, patch: { oldText: string; newText: string }) {
    const existing = await this.db.beliefs.get(id)
    if (!existing) return
    const unchanged = existing.oldText === patch.oldText && existing.newText === patch.newText
    await this.db.beliefs.update(id, {
      ...patch,
      updatedAt: nowIso(),
      sample: existing.sample && unchanged ? true : false,
    })
    this.emit()
  }

  async softDelete(kind: Deletable, id: string) {
    const now = nowIso()
    await this.db[kind].update(id, { deletedAt: now, updatedAt: now })
    this.emit()
  }

  async restore(kind: Deletable, id: string) {
    await this.db[kind].update(id, { deletedAt: null, updatedAt: nowIso() })
    this.emit()
  }

  async saveVision(categoryId: string, text: string, horizonYears: Horizon) {
    const existing = (await this.db.visions.filter((row) => row.categoryId === categoryId && !row.deletedAt).toArray()).sort(
      (a, b) => b.updatedAt.localeCompare(a.updatedAt),
    )[0]
    const now = nowIso()
    if (existing) {
      const sample = existing.sample && existing.text === text && existing.horizonYears === horizonYears
      await this.db.visions.update(existing.id, { text, horizonYears, updatedAt: now, sample })
    } else {
      await this.db.visions.add({
        id: ulid(),
        categoryId,
        text,
        horizonYears,
        sample: false,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
    }
    this.emit()
  }

  async savePurpose(categoryId: string, text: string) {
    const existing = (await this.db.purposes.filter((row) => row.categoryId === categoryId && !row.deletedAt).toArray()).sort(
      (a, b) => b.updatedAt.localeCompare(a.updatedAt),
    )[0]
    const now = nowIso()
    if (existing) {
      const sample = existing.sample && existing.text === text
      await this.db.purposes.update(existing.id, { text, updatedAt: now, sample })
    } else {
      await this.db.purposes.add({
        id: ulid(),
        categoryId,
        text,
        sample: false,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
    }
    this.emit()
  }

  async createAction(categoryId: string, text: string, cadence: Cadence): Promise<Action> {
    const rows = await this.db.actions.filter((row) => row.categoryId === categoryId && !row.deletedAt).toArray()
    const order = rows.reduce((max, row) => Math.max(max, row.order), -1) + 1
    const now = nowIso()
    const action: Action = {
      id: ulid(),
      categoryId,
      text,
      cadence,
      done: false,
      order,
      sample: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }
    await this.db.actions.add(action)
    this.emit()
    return action
  }

  async saveAction(id: string, patch: Partial<Pick<Action, 'text' | 'cadence' | 'done'>>) {
    const existing = await this.db.actions.get(id)
    if (!existing) return
    const unchanged =
      (patch.text === undefined || patch.text === existing.text) &&
      (patch.cadence === undefined || patch.cadence === existing.cadence) &&
      (patch.done === undefined || patch.done === existing.done)
    await this.db.actions.update(id, { ...patch, updatedAt: nowIso(), sample: existing.sample && unchanged ? true : false })
    this.emit()
  }

  async reorder(kind: 'actions' | 'images', _categoryId: string, orderedIds: string[]) {
    const now = nowIso()
    const table = this.db[kind]
    await this.db.transaction('rw', table, async () => {
      for (let index = 0; index < orderedIds.length; index += 1) {
        await table.update(orderedIds[index]!, { order: index, updatedAt: now })
      }
    })
    this.emit()
  }

  async addImage(categoryId: string, image: EncodedImage, caption = ''): Promise<ImageAsset> {
    const count = await this.db.images.filter((row) => row.categoryId === categoryId && !row.deletedAt).count()
    if (count >= MAX_IMAGES) throw new ImageLimitError()
    const blobId = await hashBytes(image.data)
    const now = nowIso()
    if (!(await this.db.blobs.get(blobId))) {
      try {
        await this.db.blobs.add({
          id: blobId,
          mime: image.mime,
          data: image.data,
          thumb: image.thumb,
          createdAt: now,
        })
      } catch (error) {
        if (isQuotaError(error)) throw new StorageFullError()
        throw error
      }
    }
    const asset: ImageAsset = {
      id: ulid(),
      categoryId,
      blobId,
      samplePath: null,
      caption,
      order: count,
      isCover: count === 0,
      width: image.width,
      height: image.height,
      sample: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }
    try {
      await this.db.images.add(asset)
    } catch (error) {
      if (isQuotaError(error)) throw new StorageFullError()
      throw error
    }
    this.emit()
    return asset
  }

  async updateImage(id: string, patch: { caption?: string }) {
    const existing = await this.db.images.get(id)
    if (!existing) return
    const sample = existing.sample && (patch.caption === undefined || patch.caption === existing.caption)
    await this.db.images.update(id, { ...patch, updatedAt: nowIso(), sample })
    this.emit()
  }

  async setCover(imageId: string) {
    const image = await this.db.images.get(imageId)
    if (!image || image.deletedAt) return
    const now = nowIso()
    await this.db.transaction('rw', this.db.images, async () => {
      const siblings = await this.db.images.filter((row) => row.categoryId === image.categoryId && !row.deletedAt).toArray()
      for (const sibling of siblings) {
        if (sibling.isCover && sibling.id !== imageId) {
          await this.db.images.update(sibling.id, { isCover: false, updatedAt: now })
        }
      }
      await this.db.images.update(imageId, { isCover: true, updatedAt: now })
    })
    this.emit()
  }

  async purgeBlobIfUnused(blobId: string | null) {
    if (!blobId) return
    const refs = await this.db.images.filter((row) => row.blobId === blobId && !row.deletedAt).count()
    if (refs === 0) {
      await this.db.blobs.delete(blobId)
      const cached = this.urls.get(blobId)
      if (cached) {
        URL.revokeObjectURL(cached.full)
        URL.revokeObjectURL(cached.thumb)
        this.urls.delete(blobId)
      }
    }
  }

  private async objectUrls(blobId: string) {
    const cached = this.urls.get(blobId)
    if (cached) return cached
    const row = await this.db.blobs.get(blobId)
    if (!row || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return { full: '', thumb: '' }
    }
    const data = await asArrayBuffer(row.data)
    const thumb = await asArrayBuffer(row.thumb)
    const urls = {
      full: URL.createObjectURL(new Blob([data], { type: row.mime })),
      thumb: URL.createObjectURL(new Blob([thumb], { type: row.mime })),
    }
    this.urls.set(blobId, urls)
    return urls
  }

  async thumbUrl(blobId: string) {
    return (await this.objectUrls(blobId)).thumb
  }

  async fullUrl(blobId: string) {
    return (await this.objectUrls(blobId)).full
  }

  private async latestCheckIn(date: string) {
    return (await this.db.checkIns.filter((row) => row.date === date && !row.deletedAt).toArray()).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    )[0]
  }

  async saveCheckIn(date: string, patch: CheckInPatch) {
    const now = nowIso()
    const existing = await this.latestCheckIn(date)
    if (!existing) {
      await this.db.checkIns.add({
        id: ulid(),
        date,
        mood: null,
        energy: null,
        gratitude: '',
        note: '',
        completedActionIds: [],
        sample: false,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        ...patch,
      })
    } else {
      const sample =
        existing.sample &&
        (Object.keys(patch) as (keyof CheckInPatch)[]).every((key) => sameValue(existing[key], patch[key]))
      await this.db.checkIns.update(existing.id, { ...patch, updatedAt: now, sample })
    }
    this.emit()
  }

  async toggleStep(actionId: string, date: string) {
    const action = await this.db.actions.get(actionId)
    if (!action || action.deletedAt) return
    if (action.cadence === 'once') {
      await this.saveAction(actionId, { done: !action.done })
      return
    }
    const checkIn = await this.latestCheckIn(date)
    const ids = new Set(checkIn?.completedActionIds ?? [])
    if (ids.has(actionId)) ids.delete(actionId)
    else ids.add(actionId)
    await this.saveCheckIn(date, { completedActionIds: [...ids] })
  }

  async createShadowWork(figureKey: string | null): Promise<ShadowWork> {
    const now = nowIso()
    const work: ShadowWork = {
      id: ulid(),
      figureKey,
      lovingName: '',
      originStory: '',
      beliefs: '',
      protectsFrom: '',
      signsPatterns: '',
      traitsFeelings: '',
      costs: '',
      manageHow: '',
      potential: '',
      currentQuestion: 1,
      status: 'active',
      linkedBeliefId: null,
      linkedCategoryId: null,
      sensitive: true,
      sample: false,
      groundedIn: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }
    await this.db.shadowWorks.add(work)
    this.emit()
    return work
  }

  async updateShadowWork(id: string, patch: Partial<ShadowWork>) {
    const existing = await this.db.shadowWorks.get(id)
    if (!existing) return
    const { id: _id, createdAt: _created, sample: _sample, ...rest } = patch
    const contentKeys = [
      'lovingName',
      'originStory',
      'beliefs',
      'protectsFrom',
      'signsPatterns',
      'traitsFeelings',
      'costs',
      'manageHow',
      'potential',
      'figureKey',
    ] as const
    const textChanged = contentKeys.some((key) => key in rest && rest[key] !== existing[key])
    await this.db.shadowWorks.update(id, {
      ...rest,
      updatedAt: nowIso(),
      sample: existing.sample && !textChanged ? true : false,
    })
    this.emit()
  }

  async applyBridge(choice: BridgeChoice): Promise<Belief | null> {
    const work = await this.db.shadowWorks.get(choice.shadowWorkId)
    if (!work || work.deletedAt) return null
    if (!choice.takeOld && !choice.takeNew) return null
    const oldText = choice.takeOld ? choice.oldText.trim() : ''
    const newText = choice.takeNew ? choice.newText.trim() : ''
    if (!oldText && !newText) return null
    const now = nowIso()
    let beliefId = work.linkedBeliefId
    const existing = beliefId ? await this.db.beliefs.get(beliefId) : undefined
    if (existing && !existing.deletedAt) {
      await this.db.beliefs.update(existing.id, {
        categoryId: choice.categoryId,
        oldText,
        newText,
        sourceShadowWorkId: work.id,
        updatedAt: now,
        sample: false,
      })
    } else {
      const rows = await this.db.beliefs.filter((row) => row.categoryId === choice.categoryId && !row.deletedAt).toArray()
      const order = rows.reduce((max, row) => Math.max(max, row.order), -1) + 1
      beliefId = ulid()
      await this.db.beliefs.add({
        id: beliefId,
        categoryId: choice.categoryId,
        oldText,
        newText,
        sourceShadowWorkId: work.id,
        order,
        sample: false,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
    }
    await this.db.shadowWorks.update(work.id, {
      linkedBeliefId: beliefId,
      linkedCategoryId: choice.categoryId,
      status: 'complete',
      updatedAt: now,
    })
    this.emit()
    return (await this.db.beliefs.get(beliefId!)) ?? null
  }

  async recordPractice(practiceKey: string, startedAt: string, completed: boolean, durationSeconds: number) {
    const now = nowIso()
    await this.db.sessions.add({
      id: ulid(),
      practiceKey,
      startedAt,
      completedAt: completed ? now : null,
      durationSeconds,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    })
    this.emit()
  }

  private async patchMeta(patch: Partial<Meta>) {
    await this.db.meta.update('app', { ...patch, updatedAt: nowIso() })
    this.emit()
  }

  async setTheme(theme: ThemePref) {
    await this.patchMeta({ theme })
  }

  async setReminder(reminderTime: string | null) {
    await this.patchMeta({ reminderTime })
  }

  async completeOnboarding() {
    await this.patchMeta({ onboardingDone: true })
  }

  async markBackup() {
    await this.patchMeta({ lastBackupAt: nowIso() })
  }

  async loadSample() {
    await this.ready()
    const meta = await this.db.meta.get('app')
    if (meta?.sampleLoaded) return
    const categories = alive(await this.db.categories.toArray())
    const bundle = buildSample(categories, nowIso(), localDate())
    await this.db.transaction(
      'rw',
      [this.db.beliefs, this.db.visions, this.db.purposes, this.db.actions, this.db.images, this.db.shadowWorks, this.db.checkIns, this.db.meta],
      async () => {
        await this.db.beliefs.bulkAdd(bundle.beliefs)
        await this.db.visions.bulkAdd(bundle.visions)
        await this.db.purposes.bulkAdd(bundle.purposes)
        await this.db.actions.bulkAdd(bundle.actions)
        await this.db.images.bulkAdd(bundle.images)
        await this.db.shadowWorks.bulkAdd(bundle.shadowWorks)
        await this.db.checkIns.bulkAdd(bundle.checkIns)
        await this.db.meta.update('app', { sampleLoaded: true, updatedAt: nowIso() })
      },
    )
    this.emit()
  }

  async clearSample() {
    await this.ready()
    await this.db.transaction(
      'rw',
      [this.db.beliefs, this.db.visions, this.db.purposes, this.db.actions, this.db.images, this.db.shadowWorks, this.db.checkIns, this.db.meta],
      async () => {
        for (const table of [
          this.db.beliefs,
          this.db.visions,
          this.db.purposes,
          this.db.actions,
          this.db.images,
          this.db.shadowWorks,
          this.db.checkIns,
        ] as const) {
          const rows = await table.filter((row) => row.sample).toArray()
          if (rows.length) await table.bulkDelete(rows.map((row) => row.id))
        }
        await this.db.meta.update('app', { sampleLoaded: false, updatedAt: nowIso() })
      },
    )
    this.emit()
  }

  async resetAll() {
    await this.ready()
    const meta = await this.db.meta.get('app')
    const now = nowIso()
    await this.db.transaction(
      'rw',
      [
        this.db.categories,
        this.db.beliefs,
        this.db.visions,
        this.db.purposes,
        this.db.actions,
        this.db.images,
        this.db.blobs,
        this.db.shadowWorks,
        this.db.checkIns,
        this.db.sessions,
        this.db.meta,
      ],
      async () => {
        await Promise.all([
          this.db.categories.clear(),
          this.db.beliefs.clear(),
          this.db.visions.clear(),
          this.db.purposes.clear(),
          this.db.actions.clear(),
          this.db.images.clear(),
          this.db.blobs.clear(),
          this.db.shadowWorks.clear(),
          this.db.checkIns.clear(),
          this.db.sessions.clear(),
          this.db.meta.clear(),
        ])
        await this.db.meta.add({
          ...defaultMeta(now),
          onboardingDone: true,
          theme: meta?.theme ?? 'system',
          reminderTime: meta?.reminderTime ?? null,
        })
        await this.db.categories.bulkAdd(seedCategories(now))
      },
    )
    this.urls.clear()
    this.emit()
  }

  async exportBackup(includeSensitive: boolean): Promise<Uint8Array> {
    const rows = await this.allRows()
    const shadowWorks = includeSensitive ? rows.shadowWorks : rows.shadowWorks.filter((work) => !work.sensitive)
    const images = rows.images
    const blobIds = [...new Set(images.map((image) => image.blobId).filter((id): id is string => !!id))]
    const stored = (await this.db.blobs.bulkGet(blobIds)).filter((blob): blob is NonNullable<typeof blob> => !!blob)
    const normalized = await Promise.all(
      stored.map(async (blob) => ({
        ...blob,
        data: await asArrayBuffer(blob.data),
        thumb: await asArrayBuffer(blob.thumb),
      })),
    )
    const present = new Set(normalized.map((blob) => blob.id))
    const file: BackupFile = {
      app: 'lebensmosaik',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: nowIso(),
      includesSensitive: includeSensitive,
      categories: rows.categories,
      beliefs: rows.beliefs,
      visions: rows.visions,
      purposes: rows.purposes,
      actions: rows.actions,
      images: images.map((image) => (image.blobId && !present.has(image.blobId) ? { ...image, blobId: null } : image)),
      shadowWorks,
      checkIns: rows.checkIns,
      sessions: rows.sessions,
      meta: rows.meta,
      blobMeta: normalized.map((blob) => ({ id: blob.id, mime: blob.mime, createdAt: blob.createdAt })),
    }
    return encodeBackup(file, normalized)
  }

  async importBackup(bytes: Uint8Array) {
    await this.ready()
    const { file, blobs } = await decodeBackup(bytes)
    const now = nowIso()
    await this.db.transaction(
      'rw',
      [
        this.db.categories,
        this.db.beliefs,
        this.db.visions,
        this.db.purposes,
        this.db.actions,
        this.db.images,
        this.db.blobs,
        this.db.shadowWorks,
        this.db.checkIns,
        this.db.sessions,
        this.db.meta,
      ],
      async () => {
        await Promise.all([
          this.db.categories.clear(),
          this.db.beliefs.clear(),
          this.db.visions.clear(),
          this.db.purposes.clear(),
          this.db.actions.clear(),
          this.db.images.clear(),
          this.db.blobs.clear(),
          this.db.shadowWorks.clear(),
          this.db.checkIns.clear(),
          this.db.sessions.clear(),
        ])
        await this.db.categories.bulkAdd(file.categories)
        if (file.beliefs.length) await this.db.beliefs.bulkAdd(file.beliefs)
        if (file.visions.length) await this.db.visions.bulkAdd(file.visions)
        if (file.purposes.length) await this.db.purposes.bulkAdd(file.purposes)
        if (file.actions.length) await this.db.actions.bulkAdd(file.actions)
        if (file.images.length) await this.db.images.bulkAdd(file.images)
        if (blobs.length) await this.db.blobs.bulkAdd(blobs)
        if (file.shadowWorks.length) await this.db.shadowWorks.bulkAdd(file.shadowWorks)
        if (file.checkIns.length) await this.db.checkIns.bulkAdd(file.checkIns)
        if (file.sessions.length) await this.db.sessions.bulkAdd(file.sessions)
        await this.db.meta.put({
          ...file.meta,
          id: 'app',
          schemaVersion: SCHEMA_VERSION,
          onboardingDone: true,
          lastBackupAt: now,
          updatedAt: now,
        })
      },
    )
    await this.ensureCategories()
    this.urls.clear()
    this.emit()
  }

  async requestPersist() {
    if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false
    try {
      return await navigator.storage.persist()
    } catch {
      return false
    }
  }

  async storageEstimate() {
    if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
      return { usage: null, quota: null, persisted: null }
    }
    try {
      const estimate = await navigator.storage.estimate()
      const persisted = navigator.storage.persisted ? await navigator.storage.persisted() : null
      return { usage: estimate.usage ?? null, quota: estimate.quota ?? null, persisted }
    } catch {
      return { usage: null, quota: null, persisted: null }
    }
  }
}

function sameValue(left: unknown, right: unknown): boolean {
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((item, index) => item === right[index])
  }
  return left === right
}

let singleton: LocalRepository | null = null

export function getRepository(): LocalRepository {
  if (!singleton) singleton = new LocalRepository()
  return singleton
}

export function createLocalRepository(name: string): LocalRepository {
  return new LocalRepository(name)
}
