import { ulid } from 'ulid'
import type { Action, Belief, Cadence, Category, CheckIn, ImageAsset, Purpose, ShadowWork, Vision } from '@/data/types'

export interface SampleBundle {
  beliefs: Belief[]
  visions: Vision[]
  purposes: Purpose[]
  actions: Action[]
  images: ImageAsset[]
  shadowWorks: ShadowWork[]
  checkIns: CheckIn[]
}

function stamp(now: string) {
  return { createdAt: now, updatedAt: now, deletedAt: null as string | null, sample: true }
}

function imagesFor(categoryId: string, files: string[], now: string): ImageAsset[] {
  return files.map((file, index) => ({
    id: ulid(),
    categoryId,
    blobId: null,
    samplePath: file,
    caption: '',
    order: index,
    isCover: index === 0,
    width: 1200,
    height: 800,
    ...stamp(now),
  }))
}

export function buildSample(categories: Category[], now: string, today: string): SampleBundle {
  const byKey = new Map(categories.map((category) => [category.key, category]))
  const id = (key: string) => {
    const category = byKey.get(key)
    if (!category) throw new Error(`Bereich fehlt: ${key}`)
    return category.id
  }

  const beliefs: Belief[] = []
  const visions: Vision[] = []
  const purposes: Purpose[] = []
  const actions: Action[] = []
  const images: ImageAsset[] = []

  const belief = (key: string, oldText: string, newText: string, source: string | null = null) => {
    beliefs.push({
      id: ulid(),
      categoryId: id(key),
      oldText,
      newText,
      sourceShadowWorkId: source,
      order: 0,
      ...stamp(now),
    })
  }
  const vision = (key: string, text: string, horizonYears: 1 | 3 | 5 | 10 = 5) => {
    visions.push({ id: ulid(), categoryId: id(key), text, horizonYears, ...stamp(now) })
  }
  const purpose = (key: string, text: string) => {
    purposes.push({ id: ulid(), categoryId: id(key), text, ...stamp(now) })
  }

  belief(
    'koerper',
    'Ich bin einfach kein Sporttyp.',
    'Bewegung gehört zu meinem Alltag – in einem Tempo, das zu mir passt.',
  )
  vision(
    'koerper',
    'An einem gewöhnlichen Morgen wache ich ausgeruht auf. Mein Körper fühlt sich leicht und zuverlässig an. Ich bewege mich gern: ein Lauf am Wasser, Krafttraining, viel Zeit an der frischen Luft.',
  )
  const koerperSpecs: { text: string; cadence: Cadence; done: boolean }[] = [
    { text: '3× die Woche 40 Minuten Bewegung', cadence: 'weekly', done: false },
    { text: 'Bildschirmfreie Stunde vor dem Schlafen', cadence: 'daily', done: false },
    { text: 'Einmal wöchentlich in Ruhe kochen', cadence: 'weekly', done: false },
  ]
  const koerperActions: Action[] = koerperSpecs.map((row, order) => ({
    id: ulid(),
    categoryId: id('koerper'),
    order,
    ...row,
    ...stamp(now),
  }))
  actions.push(...koerperActions)

  belief('geist', 'Dafür bin ich zu spät dran.', 'Lernen darf langsam und neugierig sein.')
  vision('geist', 'Ich lese wieder, was mich wirklich interessiert, und kann einer Freundin in eigenen Worten erzählen, was ich verstanden habe.', 3)

  vision('gefuehle', 'Mein Alltag hat Pausen, in denen ich merke, wie es mir geht, bevor der Tag mich überholt.', 3)

  belief('sinn', 'Ruhe muss ich mir erst verdienen.', 'Tiefe darf mitten im gewöhnlichen Tag vorkommen.')
  vision('sinn', 'Einmal am Tag ist es still, ohne Leistung. Ich weiß, wofür ich morgens aufstehe, auch wenn der Satz klein ist.', 5)

  belief('partnerschaft', 'Nähe muss immer leicht sein, sonst stimmt etwas nicht.', 'Wir dürfen uns verfehlen und wieder aufeinander zukommen.')
  vision('partnerschaft', 'Wir essen oft zusammen, ohne Bildschirm. Wir sagen, was wir brauchen, und es darf ungelenk sein.', 5)
  purpose('partnerschaft', 'Weil ich im Alltag spüren will, dass wir auf derselben Seite stehen, nicht nur an guten Abenden.')
  actions.push({
    id: ulid(),
    categoryId: id('partnerschaft'),
    text: 'Einmal die Woche ein Spaziergang ohne Thema, das gelöst werden muss',
    cadence: 'weekly',
    done: false,
    order: 0,
    ...stamp(now),
  })

  belief('familie', 'Ich muss für alle die Ruhe halten.', 'Ich darf auch der Mensch sein, der etwas braucht.')
  vision('familie', 'Ich bin verlässlich und gleichzeitig nicht unsichtbar. Es gibt Rituale, die klein sind und trotzdem uns gehören.', 5)
  purpose('familie', 'Weil Zugehörigkeit für mich nach einem Tisch klingt, an dem niemand funktionieren muss.')

  vision('freunde', 'Ich treffe ein paar Menschen regelmäßig, ohne den Abend perfekt planen zu müssen.', 3)

  const berufBeliefId = ulid()
  const shadowId = ulid()
  beliefs.push({
    id: berufBeliefId,
    categoryId: id('beruf'),
    oldText: 'Ich muss perfekt sein, sonst werde ich nicht gemocht.',
    newText: 'Die Sorgfalt in ihm kann Qualität und Verlässlichkeit werden, ohne Härte.',
    sourceShadowWorkId: shadowId,
    order: 0,
    ...stamp(now),
  })
  vision('beruf', 'Ich arbeite an Dingen, die ich am Abend ohne Scham erzählen kann. Gut genug ist ein vollständiger Satz.', 5)

  vision(
    'gesamtbild',
    'Ich wache ohne Eile auf, bewege mich, arbeite an einer Sache, die ich ernst nehme, und esse abends mit Menschen, die mich kennen. Der Tag hat eine stille Stelle.',
    5,
  )

  const galleries: Record<string, string[]> = {
    koerper: ['koerper.jpg', 'mood-run.jpg', 'mood-food.jpg', 'mood-stretch.jpg', 'mood-gym.jpg'],
    geist: ['geist.jpg', 'geist-2.jpg', 'geist-3.jpg', 'geist-4.jpg'],
    gefuehle: ['gefuehle.jpg', 'gefuehle-3.jpg', 'gefuehle-4.jpg', 'gefuehle-2.jpg'],
    charakter: ['charakter.jpg', 'charakter-2.jpg', 'charakter-3.jpg', 'charakter-4.jpg'],
    sinn: ['sinn.jpg', 'sinn-2.jpg', 'sinn-3.jpg'],
    partnerschaft: ['partnerschaft-2.jpg', 'partnerschaft-3.jpg', 'partnerschaft-4.jpg', 'partnerschaft.jpg'],
    familie: ['familie.jpg', 'familie-3.jpg', 'familie-4.jpg'],
    freunde: ['freunde.jpg', 'freunde-3.jpg', 'freunde-4.jpg'],
    finanzen: ['finanzen.jpg', 'finanzen-4.jpg', 'finanzen-3.jpg'],
    beruf: ['beruf.jpg', 'beruf-2.jpg', 'beruf-3.jpg', 'beruf-4.jpg'],
    zuhause: ['zuhause.jpg', 'zuhause-3.jpg', 'zuhause-4.jpg'],
    gesamtbild: ['gesamtbild.jpg', 'familie.jpg', 'koerper.jpg', 'geist.jpg', 'zuhause-3.jpg'],
  }
  for (const [key, files] of Object.entries(galleries)) images.push(...imagesFor(id(key), files, now))

  const shadow: ShadowWork = {
    id: shadowId,
    figureKey: 'kritik',
    lovingName: 'Der treue Prüfer',
    originStory: 'In der Schule für jeden Fehler sichtbar zurechtgewiesen. Fehler fühlten sich gefährlich an.',
    beliefs: 'Ich muss perfekt sein, sonst werde ich nicht gemocht.',
    protectsFrom: 'Vor Beschämung und davor, dass jemand die Liebe zurückzieht.',
    signsPatterns: 'Enge in der Brust, ein scharfer Satz im Kopf, noch einmal alles kontrollieren.',
    traitsFeelings: 'Wachsam, streng, manchmal erschöpft. Darunter Angst.',
    costs: 'Freude, Pausen, der Mut, etwas Unfertiges zu zeigen.',
    manageHow: 'Ihm danken, eine Sache gut genug nennen und sie dann lassen.',
    potential: 'Die Sorgfalt in ihm kann Qualität und Verlässlichkeit werden, ohne Härte.',
    currentQuestion: 9,
    status: 'complete',
    linkedBeliefId: berufBeliefId,
    linkedCategoryId: id('beruf'),
    sensitive: true,
    groundedIn: true,
    ...stamp(now),
  }

  const mask: ShadowWork = {
    id: ulid(),
    figureKey: 'maske',
    lovingName: '',
    originStory: 'Beispiel: Ich lächle, auch wenn ich schon müde bin.',
    beliefs: '',
    protectsFrom: '',
    signsPatterns: '',
    traitsFeelings: '',
    costs: '',
    manageHow: '',
    potential: '',
    currentQuestion: 3,
    status: 'paused',
    linkedBeliefId: null,
    linkedCategoryId: null,
    sensitive: true,
    groundedIn: true,
    ...stamp(now),
  }

  const checkIn: CheckIn = {
    id: ulid(),
    date: today,
    mood: 4,
    energy: 62,
    gratitude: 'Der Kaffee war heiß.\nJemand hat mir die Tür aufgehalten.',
    note: 'Ich muss heute nichts beweisen.',
    completedActionIds: [koerperActions[1]!.id],
    ...stamp(now),
  }

  return { beliefs, visions, purposes, actions, images, shadowWorks: [shadow, mask], checkIns: [checkIn] }
}
