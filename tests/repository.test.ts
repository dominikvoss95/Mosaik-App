import { unzipSync, zipSync, strToU8 } from 'fflate'
import { afterEach, describe, expect, it } from 'vitest'
import { decodeBackup } from '@/data/backup'
import { bytesEqual } from '@/data/bytes'
import { BackupError } from '@/data/errors'
import { ImageLimitError } from '@/data/errors'
import { createLocalRepository, type LocalRepository } from '@/data/repository'
import { ulid } from 'ulid'

const repos: LocalRepository[] = []

function repo() {
  const created = createLocalRepository(`test-${ulid()}`)
  repos.push(created)
  return created
}

afterEach(async () => {
  await Promise.all(repos.splice(0).map((item) => item.dispose()))
})

describe('Repository', () => {
  it('startet leer mit zwölf Bereichen und ohne Konto', async () => {
    const store = repo()
    const first = await store.snapshot()
    const second = await store.snapshot()
    expect(first.categories).toHaveLength(12)
    expect(first.beliefs).toHaveLength(0)
    expect(first.meta.onboardingDone).toBe(false)
    expect(second.categories.map((item) => item.id)).toEqual(first.categories.map((item) => item.id))
  })

  it('speichert Glaubenssatz, Vision und umbenannten Bereich', async () => {
    const store = repo()
    const snap = await store.snapshot()
    const area = snap.categories[0]!
    const belief = await store.createBelief(area.id)
    await store.saveBelief(belief.id, { oldText: 'Alt', newText: 'Neu' })
    await store.saveVision(area.id, 'Ein klarer Morgen', 10)
    await store.updateCategory(area.id, { title: 'Körper', hidden: true })
    const next = await store.snapshot()
    expect(next.beliefs[0]).toMatchObject({ oldText: 'Alt', newText: 'Neu' })
    expect(next.visions[0]).toMatchObject({ text: 'Ein klarer Morgen', horizonYears: 10 })
    expect(next.categories.find((item) => item.id === area.id)).toMatchObject({ title: 'Körper', hidden: true })
  })

  it('behält gelöschte Sätze als Grabstein und stellt sie zurück', async () => {
    const store = repo()
    const area = (await store.snapshot()).categories[0]!
    const belief = await store.createBelief(area.id)
    await store.saveBelief(belief.id, { oldText: 'Weg', newText: '' })
    await store.softDelete('beliefs', belief.id)
    expect((await store.snapshot()).beliefs).toHaveLength(0)
    await store.restore('beliefs', belief.id)
    expect((await store.snapshot()).beliefs.map((item) => item.oldText)).toEqual(['Weg'])
  })

  it('sortiert Schritte und stoppt beim zwölften Bild', async () => {
    const store = repo()
    const area = (await store.snapshot()).categories[0]!
    const first = await store.createAction(area.id, 'Eins', 'daily')
    const second = await store.createAction(area.id, 'Zwei', 'weekly')
    await store.reorder('actions', area.id, [second.id, first.id])
    expect((await store.snapshot()).actions.map((item) => item.text)).toEqual(['Zwei', 'Eins'])
    for (let index = 0; index < 12; index += 1) {
      await store.addImage(area.id, {
        data: Uint8Array.from([index, 1, 2, 3]).buffer,
        thumb: Uint8Array.from([index]).buffer,
        mime: 'image/webp',
        width: 2,
        height: 2,
      })
    }
    await expect(
      store.addImage(area.id, {
        data: Uint8Array.from([99]).buffer,
        thumb: Uint8Array.from([9]).buffer,
        mime: 'image/webp',
        width: 1,
        height: 1,
      }),
    ).rejects.toBeInstanceOf(ImageLimitError)
  })

  it('spielt Backup einschließlich Bild und Grabstein zurück', async () => {
    const store = repo()
    const snap = await store.snapshot()
    const area = snap.categories[0]!
    const belief = await store.createBelief(area.id)
    await store.saveBelief(belief.id, { oldText: 'Bleibt', newText: 'Auch' })
    const removed = await store.createBelief(area.id)
    await store.saveBelief(removed.id, { oldText: 'Weg', newText: '' })
    await store.softDelete('beliefs', removed.id)
    await store.savePurpose(area.id, 'Weil es zählt')
    const shadow = await store.createShadowWork('kritik')
    await store.updateShadowWork(shadow.id, { lovingName: 'Der treue Prüfer', beliefs: 'Ich muss perfekt sein.' })
    const image = await store.addImage(area.id, {
      data: Uint8Array.from([7, 7, 7, 7]).buffer,
      thumb: Uint8Array.from([1, 1]).buffer,
      mime: 'image/webp',
      width: 4,
      height: 4,
    })
    await store.completeOnboarding()
    const bytes = await store.exportBackup(true)
    const decoded = await decodeBackup(bytes)
    expect(bytesEqual(decoded.blobs[0]!.data, Uint8Array.from([7, 7, 7, 7]).buffer)).toBe(true)
    expect(decoded.file.beliefs.filter((item) => item.deletedAt)).toHaveLength(1)
    expect(decoded.file.shadowWorks[0]?.lovingName).toBe('Der treue Prüfer')

    const other = repo()
    await other.importBackup(bytes)
    const imported = await other.snapshot()
    expect(imported.meta.onboardingDone).toBe(true)
    expect(imported.beliefs.map((item) => item.oldText)).toEqual(['Bleibt'])
    expect(imported.purposes[0]?.text).toBe('Weil es zählt')
    expect(imported.shadowWorks[0]?.lovingName).toBe('Der treue Prüfer')
    expect(imported.images[0]?.blobId).toBe(image.blobId)
    const again = await decodeBackup(await other.exportBackup(true))
    expect(bytesEqual(again.blobs[0]!.data, Uint8Array.from([7, 7, 7, 7]).buffer)).toBe(true)
  })

  it('lässt sensible Schattenarbeit auf Wunsch aus dem Export', async () => {
    const store = repo()
    await store.createShadowWork(null)
    const area = (await store.snapshot()).categories[0]!
    const belief = await store.createBelief(area.id)
    await store.saveBelief(belief.id, { oldText: '', newText: 'Im Mosaik' })
    const open = await decodeBackup(await store.exportBackup(true))
    const quiet = await decodeBackup(await store.exportBackup(false))
    expect(open.file.shadowWorks).toHaveLength(1)
    expect(quiet.file.includesSensitive).toBe(false)
    expect(quiet.file.shadowWorks).toHaveLength(0)
    expect(quiet.file.beliefs.some((item) => item.newText === 'Im Mosaik')).toBe(true)
  })

  it('weist fremde, neuere und unvollständige Dateien ab', async () => {
    const store = repo()
    const bytes = await store.exportBackup(true)
    const files = unzipSync(bytes)
    const json = JSON.parse(new TextDecoder().decode(files['lebensmosaik.json'])) as { app: string; schemaVersion: number }
    json.app = 'anders'
    const foreign = zipSync({ 'lebensmosaik.json': strToU8(JSON.stringify(json)) })
    await expect(decodeBackup(foreign)).rejects.toMatchObject({ code: 'not-ours' })
    json.app = 'lebensmosaik'
    json.schemaVersion = 99
    const newer = zipSync({ 'lebensmosaik.json': strToU8(JSON.stringify(json)) })
    await expect(decodeBackup(newer)).rejects.toBeInstanceOf(BackupError)
    await expect(decodeBackup(newer)).rejects.toMatchObject({ code: 'newer' })
    await expect(decodeBackup(zipSync({ 'notiz.txt': strToU8('hallo') }))).rejects.toMatchObject({ code: 'invalid' })
  })

  it('übernimmt Frage 3 und 9 nur auf Wunsch', async () => {
    const store = repo()
    const area = (await store.snapshot()).categories.find((item) => item.key === 'beruf')!
    const work = await store.createShadowWork('kritik')
    await store.updateShadowWork(work.id, { beliefs: 'Ich muss perfekt sein.', potential: 'Sorgfalt ohne Härte.' })
    expect(await store.applyBridge({ shadowWorkId: work.id, categoryId: area.id, takeOld: false, takeNew: false, oldText: 'x', newText: 'y' })).toBeNull()
    expect((await store.snapshot()).beliefs).toHaveLength(0)
    const belief = await store.applyBridge({
      shadowWorkId: work.id,
      categoryId: area.id,
      takeOld: true,
      takeNew: true,
      oldText: 'Ich muss perfekt sein.',
      newText: 'Sorgfalt ohne Härte.',
    })
    expect(belief).toMatchObject({ oldText: 'Ich muss perfekt sein.', newText: 'Sorgfalt ohne Härte.', sourceShadowWorkId: work.id })
    const snap = await store.snapshot()
    expect(snap.shadowWorks[0]).toMatchObject({ linkedBeliefId: belief!.id, linkedCategoryId: area.id, status: 'complete' })
  })

  it('entfernt Beispielinhalte, behält aber bearbeitete Sätze', async () => {
    const store = repo()
    await store.loadSample()
    await store.loadSample()
    const loaded = await store.snapshot()
    expect(loaded.meta.sampleLoaded).toBe(true)
    expect(loaded.beliefs.length).toBeGreaterThan(0)
    expect(loaded.images.every((image) => image.sample)).toBe(true)
    const kept = loaded.beliefs[0]!
    await store.saveBelief(kept.id, { oldText: kept.oldText, newText: 'Mein eigener Satz' })
    await store.clearSample()
    const cleared = await store.snapshot()
    expect(cleared.meta.sampleLoaded).toBe(false)
    expect(cleared.beliefs).toHaveLength(1)
    expect(cleared.beliefs[0]).toMatchObject({ newText: 'Mein eigener Satz', sample: false })
    expect(cleared.images).toHaveLength(0)
    expect(cleared.shadowWorks).toHaveLength(0)
  })

  it('hakt einen täglichen Schritt im Check-in ab, ohne ihn zu löschen', async () => {
    const store = repo()
    const area = (await store.snapshot()).categories[0]!
    const action = await store.createAction(area.id, 'Spazieren', 'daily')
    await store.toggleStep(action.id, '2026-12-05')
    const snap = await store.snapshot()
    expect(snap.actions[0]?.deletedAt ?? null).toBeNull()
    expect(snap.checkIns[0]).toMatchObject({ date: '2026-12-05', completedActionIds: [action.id] })
    await store.toggleStep(action.id, '2026-12-05')
    expect((await store.snapshot()).checkIns[0]?.completedActionIds).toEqual([])
  })
})
