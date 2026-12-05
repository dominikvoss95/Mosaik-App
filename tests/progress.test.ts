import { describe, expect, it } from 'vitest'
import { isoWeekKey } from '@/data/dates'
import { moveId } from '@/data/order'
import { blockProgress, figureStatus, overallProgress, todaySteps } from '@/data/progress'
import type { Action, Category, CheckIn } from '@/data/types'

const category = (id: string, order: number, hidden = false): Category => ({
  id,
  key: id,
  title: id,
  prompt: '',
  order,
  hidden,
  accent: '#000',
  isOverview: false,
  createdAt: '',
  updatedAt: '',
  deletedAt: null,
})

describe('Fortschritt', () => {
  it('zählt nur gefüllte Bausteine und blendet versteckte Bereiche aus', () => {
    const categories = [category('a', 1), category('b', 2, true), category('c', 3)]
    const data = {
      beliefs: [
        { categoryId: 'a', oldText: 'alt', newText: '', deletedAt: null },
        { categoryId: 'a', oldText: ' ', newText: ' ', deletedAt: null },
        { categoryId: 'b', oldText: 'zählt nicht', newText: 'auch nicht', deletedAt: null },
      ],
      visions: [{ categoryId: 'a', text: 'Bild', deletedAt: null }],
      purposes: [{ categoryId: 'c', text: '   ', deletedAt: null }],
      actions: [{ categoryId: 'a', text: 'Schritt', deletedAt: null }],
    }
    expect(blockProgress('a', data)).toMatchObject({ belief: true, vision: true, purpose: false, strategy: true, done: 3 })
    expect(blockProgress('c', data).done).toBe(0)
    expect(overallProgress(categories, data)).toEqual({ done: 3, total: 8, areasStarted: 1, areas: 2 })
  })

  it('holt höchstens drei offene Schritte und behält heute Erledigtes', () => {
    const categories = [category('a', 1), category('hidden', 2, true)]
    const actions: Action[] = [0, 1, 2, 3].map((order) => ({
      id: `act-${order}`,
      categoryId: 'a',
      text: `Schritt ${order}`,
      cadence: 'daily',
      done: false,
      order,
      sample: false,
      createdAt: '',
      updatedAt: '',
      deletedAt: null,
    }))
    actions.push({
      ...actions[0]!,
      id: 'hidden-step',
      categoryId: 'hidden',
      text: 'Unsichtbar',
    })
    const doneToday: CheckIn = {
      id: 'c1',
      date: '2026-12-05',
      mood: null,
      energy: null,
      gratitude: '',
      note: '',
      completedActionIds: ['act-0'],
      sample: false,
      createdAt: '',
      updatedAt: '',
      deletedAt: null,
    }
    const steps = todaySteps(actions, [doneToday], categories, '2026-12-05')
    expect(steps.map((step) => step.action.id)).toEqual(['act-0', 'act-1', 'act-2', 'act-3'].slice(0, 4))
    expect(steps.filter((step) => !step.done)).toHaveLength(3)
    expect(steps[0]).toMatchObject({ done: true, action: { id: 'act-0' } })
    expect(steps.some((step) => step.action.id === 'hidden-step')).toBe(false)
  })

  it('wertet wöchentliche Schritte über die ISO-Woche', () => {
    const categories = [category('a', 1)]
    const action: Action = {
      id: 'week',
      categoryId: 'a',
      text: 'Anruf',
      cadence: 'weekly',
      done: false,
      order: 0,
      sample: false,
      createdAt: '',
      updatedAt: '',
      deletedAt: null,
    }
    const earlier: CheckIn = {
      id: 'c',
      date: '2026-12-01',
      mood: null,
      energy: null,
      gratitude: '',
      note: '',
      completedActionIds: ['week'],
      sample: false,
      createdAt: '',
      updatedAt: '',
      deletedAt: null,
    }
    expect(isoWeekKey('2026-12-01')).toBe(isoWeekKey('2026-12-05'))
    const steps = todaySteps([action], [earlier], categories, '2026-12-05')
    expect(steps).toHaveLength(0)
  })
})

describe('Hilfen', () => {
  it('kennt ISO-Wochen an den Jahresgrenzen', () => {
    expect(isoWeekKey('2024-01-01')).toBe('2024-W01')
    expect(isoWeekKey('2020-12-31')).toBe('2020-W53')
    expect(isoWeekKey('2026-01-01')).toBe('2026-W01')
  })

  it('verschiebt Einträge und lässt die Enden in Ruhe', () => {
    expect(moveId(['a', 'b', 'c'], 'b', -1)).toEqual(['b', 'a', 'c'])
    expect(moveId(['a', 'b', 'c'], 'a', -1)).toBeNull()
    expect(moveId(['a', 'b'], 'missing', 1)).toBeNull()
  })

  it('liest den Stand einer Gestalt', () => {
    expect(figureStatus([], 'maske')).toBe('open')
    expect(figureStatus([{ figureKey: 'maske', status: 'paused', deletedAt: null }], 'maske')).toBe('active')
    expect(
      figureStatus(
        [
          { figureKey: 'maske', status: 'complete', deletedAt: null },
          { figureKey: 'maske', status: 'active', deletedAt: '2026-01-01' },
        ],
        'maske',
      ),
    ).toBe('complete')
  })
})
