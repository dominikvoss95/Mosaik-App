export type Iso = string
export type Id = string
export type ThemePref = 'light' | 'dark' | 'system'
export type Cadence = 'once' | 'daily' | 'weekly'
export type Horizon = 1 | 3 | 5 | 10
export type ShadowStatus = 'active' | 'paused' | 'complete'
export type ShadowField =
  | 'lovingName'
  | 'originStory'
  | 'beliefs'
  | 'protectsFrom'
  | 'signsPatterns'
  | 'traitsFeelings'
  | 'costs'
  | 'manageHow'
  | 'potential'

interface Stamped {
  id: Id
  createdAt: Iso
  updatedAt: Iso
  deletedAt: Iso | null
}

export interface Category extends Stamped {
  key: string
  title: string
  prompt: string
  order: number
  hidden: boolean
  accent: string
  isOverview: boolean
}

export interface Belief extends Stamped {
  categoryId: Id
  oldText: string
  newText: string
  sourceShadowWorkId: Id | null
  order: number
  sample: boolean
}

export interface Vision extends Stamped {
  categoryId: Id
  text: string
  horizonYears: Horizon
  sample: boolean
}

export interface Purpose extends Stamped {
  categoryId: Id
  text: string
  sample: boolean
}

export interface Action extends Stamped {
  categoryId: Id
  text: string
  cadence: Cadence
  done: boolean
  order: number
  sample: boolean
}

export interface ImageAsset extends Stamped {
  categoryId: Id
  blobId: Id | null
  samplePath: string | null
  caption: string
  order: number
  isCover: boolean
  width: number
  height: number
  sample: boolean
}

export interface BlobRecord {
  id: Id
  mime: string
  data: ArrayBuffer
  thumb: ArrayBuffer
  createdAt: Iso
}

export interface ShadowWork extends Stamped {
  figureKey: string | null
  lovingName: string
  originStory: string
  beliefs: string
  protectsFrom: string
  signsPatterns: string
  traitsFeelings: string
  costs: string
  manageHow: string
  potential: string
  currentQuestion: number
  status: ShadowStatus
  linkedBeliefId: Id | null
  linkedCategoryId: Id | null
  sensitive: boolean
  sample: boolean
  groundedIn: boolean
}

export interface CheckIn extends Stamped {
  date: string
  mood: number | null
  energy: number | null
  gratitude: string
  note: string
  completedActionIds: Id[]
  sample: boolean
}

export interface PracticeSession extends Stamped {
  practiceKey: string
  startedAt: Iso
  completedAt: Iso | null
  durationSeconds: number
}

export interface Meta {
  id: 'app'
  schemaVersion: number
  lastBackupAt: Iso | null
  onboardingDone: boolean
  sampleLoaded: boolean
  theme: ThemePref
  reminderTime: string | null
  createdAt: Iso
  updatedAt: Iso
}

export interface AppSnapshot {
  meta: Meta
  categories: Category[]
  beliefs: Belief[]
  visions: Vision[]
  purposes: Purpose[]
  actions: Action[]
  images: ImageAsset[]
  shadowWorks: ShadowWork[]
  checkIns: CheckIn[]
  sessions: PracticeSession[]
}

export interface EncodedImage {
  data: ArrayBuffer
  thumb: ArrayBuffer
  mime: string
  width: number
  height: number
}

export interface BridgeChoice {
  shadowWorkId: Id
  categoryId: Id
  takeOld: boolean
  takeNew: boolean
  oldText: string
  newText: string
}

export type CheckInPatch = Partial<
  Pick<CheckIn, 'mood' | 'energy' | 'gratitude' | 'note' | 'completedActionIds'>
>
