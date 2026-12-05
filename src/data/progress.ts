import type { Action, Category, CheckIn } from './types'
import { isoWeekKey } from './dates'

export interface ProgressSource {
  beliefs: { categoryId: string; oldText: string; newText: string; deletedAt: string | null }[]
  visions: { categoryId: string; text: string; deletedAt: string | null }[]
  purposes: { categoryId: string; text: string; deletedAt: string | null }[]
  actions: { categoryId: string; text: string; deletedAt: string | null }[]
}

export interface BlockProgress {
  belief: boolean
  vision: boolean
  purpose: boolean
  strategy: boolean
  done: number
}

function alive<T extends { deletedAt: string | null; categoryId: string }>(rows: T[], categoryId: string): T[] {
  return rows.filter((row) => row.categoryId === categoryId && !row.deletedAt)
}

export function blockProgress(categoryId: string, data: ProgressSource): BlockProgress {
  const belief = alive(data.beliefs, categoryId).some((row) => row.oldText.trim() || row.newText.trim())
  const vision = alive(data.visions, categoryId).some((row) => row.text.trim())
  const purpose = alive(data.purposes, categoryId).some((row) => row.text.trim())
  const strategy = alive(data.actions, categoryId).some((row) => row.text.trim())
  const done = [belief, vision, purpose, strategy].filter(Boolean).length
  return { belief, vision, purpose, strategy, done }
}

export function overallProgress(categories: Pick<Category, 'id' | 'hidden'>[], data: ProgressSource) {
  const visible = categories.filter((category) => !category.hidden)
  let done = 0
  let areasStarted = 0
  for (const category of visible) {
    const progress = blockProgress(category.id, data)
    done += progress.done
    if (progress.done > 0) areasStarted += 1
  }
  return { done, total: visible.length * 4, areasStarted, areas: visible.length }
}

export interface TodayStep {
  action: Action
  category: Category
  done: boolean
}

export function todaySteps(
  actions: Action[],
  checkIns: CheckIn[],
  categories: Category[],
  date: string,
  limit = 3,
): TodayStep[] {
  const visible = new Map(categories.filter((category) => !category.hidden).map((category) => [category.id, category]))
  const week = isoWeekKey(date)
  const todayIds = new Set(
    checkIns.filter((checkIn) => !checkIn.deletedAt && checkIn.date === date).flatMap((checkIn) => checkIn.completedActionIds),
  )
  const weekIds = new Set(
    checkIns
      .filter((checkIn) => !checkIn.deletedAt && isoWeekKey(checkIn.date) === week)
      .flatMap((checkIn) => checkIn.completedActionIds),
  )

  const rows: TodayStep[] = []
  for (const action of actions) {
    if (action.deletedAt || !action.text.trim()) continue
    const category = visible.get(action.categoryId)
    if (!category) continue
    const done =
      action.cadence === 'once' ? action.done : action.cadence === 'daily' ? todayIds.has(action.id) : weekIds.has(action.id)
    rows.push({ action, category, done })
  }

  const byOrder = (a: TodayStep, b: TodayStep) =>
    a.category.order - b.category.order || a.action.order - b.action.order

  const pending = rows.filter((row) => !row.done).sort(byOrder).slice(0, limit)
  const doneToday = rows
    .filter((row) => row.done && row.action.cadence !== 'once' && todayIds.has(row.action.id))
    .sort(byOrder)
  const seen = new Set<string>()
  const merged: TodayStep[] = []
  for (const row of [...doneToday, ...pending].sort(byOrder)) {
    if (seen.has(row.action.id)) continue
    seen.add(row.action.id)
    merged.push(row)
  }
  return merged
}

export function figureStatus(
  works: { figureKey: string | null; status: string; deletedAt: string | null }[],
  figureKey: string,
): 'open' | 'active' | 'complete' {
  const rows = works.filter((work) => !work.deletedAt && work.figureKey === figureKey)
  if (rows.length === 0) return 'open'
  if (rows.some((work) => work.status !== 'complete')) return 'active'
  return 'complete'
}

export function hasPersonalContent(snapshot: ProgressSource & { images: { deletedAt: string | null; sample?: boolean }[]; shadowWorks: { deletedAt: string | null }[]; checkIns: { deletedAt: string | null }[] }): boolean {
  const text =
    snapshot.beliefs.some((row) => !row.deletedAt && (row.oldText.trim() || row.newText.trim())) ||
    snapshot.visions.some((row) => !row.deletedAt && row.text.trim()) ||
    snapshot.purposes.some((row) => !row.deletedAt && row.text.trim()) ||
    snapshot.actions.some((row) => !row.deletedAt && row.text.trim())
  return (
    text ||
    snapshot.images.some((row) => !row.deletedAt) ||
    snapshot.shadowWorks.some((row) => !row.deletedAt) ||
    snapshot.checkIns.some((row) => !row.deletedAt)
  )
}
