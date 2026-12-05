import { useState, type ReactNode } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { HORIZONS, PROMPTS } from '@/content/catalog'
import { de } from '@/content/de'
import { moveId } from '@/data/order'
import type { Action, Belief, Cadence, Horizon } from '@/data/types'
import { useAutosave } from '@/hooks/useAutosave'
import { useApp } from '@/state/AppState'
import { NavBar, Prompts, useTitle } from '@/components/ui'

export function Editor() {
  const params = useParams()
  const block = params.block
  const { snap } = useApp()
  const category = snap.categories.find((item) => item.key === params.key)
  const title =
    block === 'glaubenssatz' ? de.blocks.belief : block === 'vision' ? de.blocks.vision : block === 'warum' ? de.blocks.purpose : de.blocks.strategy
  useTitle(category ? `${title} · ${category.title}` : title)
  if (!category) return <Navigate to="/mosaik" replace />
  if (block === 'glaubenssatz') return <BeliefEditor categoryId={category.id} categoryKey={category.key} />
  if (block === 'vision') return <VisionEditor categoryId={category.id} categoryKey={category.key} />
  if (block === 'warum') return <PurposeEditor categoryId={category.id} categoryKey={category.key} />
  if (block === 'strategie') return <StrategyEditor categoryId={category.id} categoryKey={category.key} />
  return <Navigate to={`/mosaik/${category.key}`} replace />
}

function SaveMark({ state }: { state: 'idle' | 'saving' | 'saved' }) {
  if (state === 'idle') return null
  return <span data-testid="save-status">{state === 'saving' ? de.saving : de.saved}</span>
}

function BeliefEditor({ categoryId, categoryKey }: { categoryId: string; categoryKey: string }) {
  const { snap, repo, notify } = useApp()
  const initial = snap.beliefs.filter((item) => item.categoryId === categoryId)
  const [rows, setRows] = useState<Belief[]>(initial)
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  useAutosave(async () => {
    setState('saving')
    for (const row of rows) await repo.saveBelief(row.id, { oldText: row.oldText, newText: row.newText })
    setState('saved')
  }, [rows])

  async function add() {
    const created = await repo.createBelief(categoryId)
    setRows((current) => [...current, created])
  }

  return (
    <EditorFrame categoryKey={categoryKey} title={de.blocks.belief} state={state}>
      <Prompts items={PROMPTS.belief} />
      <p className="text-sm text-mute">{de.editor.beliefHint}</p>
      {rows.map((row) => (
        <article key={row.id} className="card space-y-2 p-3">
          <label className="block text-[10px] font-semibold tracking-wide text-mute uppercase" htmlFor={`${row.id}-old`}>{de.blocks.hindering}</label>
          <textarea id={`${row.id}-old`} className="writing field min-h-20" data-testid="belief-old" value={row.oldText} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, oldText: event.target.value } : item))} />
          <label className="block text-[10px] font-semibold tracking-wide text-mute uppercase" htmlFor={`${row.id}-new`}>{de.blocks.strengthening}</label>
          <textarea id={`${row.id}-new`} className="writing field min-h-20" data-testid="belief-new" value={row.newText} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, newText: event.target.value } : item))} />
          {row.sourceShadowWorkId && <p className="inline-flex rounded-full bg-past-soft px-2 py-1 text-[11px] font-semibold text-past">{de.blocks.fromShadow}</p>}
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              const removed = row
              setRows((current) => current.filter((item) => item.id !== row.id))
              void repo.softDelete('beliefs', row.id)
              notify(de.editor.removeBelief, () => {
                void repo.restore('beliefs', removed.id)
                setRows((current) => [...current, removed])
              })
            }}
          >
            {de.delete}
          </button>
        </article>
      ))}
      <button className="btn btn-ghost btn-block" type="button" onClick={() => void add()}>{de.editor.addBelief}</button>
    </EditorFrame>
  )
}

function VisionEditor({ categoryId, categoryKey }: { categoryId: string; categoryKey: string }) {
  const { snap, repo } = useApp()
  const existing = snap.visions.find((item) => item.categoryId === categoryId)
  const [text, setText] = useState(existing?.text ?? '')
  const [horizon, setHorizon] = useState<Horizon>(existing?.horizonYears ?? 5)
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  useAutosave(async () => {
    setState('saving')
    await repo.saveVision(categoryId, text, horizon)
    setState('saved')
  }, [text, horizon])
  return (
    <EditorFrame categoryKey={categoryKey} title={de.blocks.vision} state={state}>
      <Prompts items={PROMPTS.vision} />
      <fieldset>
        <legend className="text-sm font-medium text-soft">{de.editor.horizon}</legend>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {HORIZONS.map((value) => (
            <button key={value} type="button" className={`btn ${horizon === value ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={horizon === value} onClick={() => setHorizon(value)}>
              {value} {de.editor.years}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="sr-only" htmlFor="vision-text">{de.blocks.vision}</label>
      <textarea id="vision-text" className="writing field min-h-56" placeholder={de.editor.visionPlaceholder} value={text} onChange={(event) => setText(event.target.value)} />
    </EditorFrame>
  )
}

function PurposeEditor({ categoryId, categoryKey }: { categoryId: string; categoryKey: string }) {
  const { snap, repo } = useApp()
  const existing = snap.purposes.find((item) => item.categoryId === categoryId)
  const [text, setText] = useState(existing?.text ?? '')
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  useAutosave(async () => {
    setState('saving')
    await repo.savePurpose(categoryId, text)
    setState('saved')
  }, [text])
  return (
    <EditorFrame categoryKey={categoryKey} title={de.blocks.purpose} state={state}>
      <Prompts items={PROMPTS.purpose} />
      <label className="sr-only" htmlFor="purpose-text">{de.blocks.purpose}</label>
      <textarea id="purpose-text" className="writing field min-h-56" placeholder={de.editor.purposePlaceholder} value={text} onChange={(event) => setText(event.target.value)} />
    </EditorFrame>
  )
}

function StrategyEditor({ categoryId, categoryKey }: { categoryId: string; categoryKey: string }) {
  const { snap, repo, notify } = useApp()
  const initial = snap.actions.filter((item) => item.categoryId === categoryId)
  const [rows, setRows] = useState<Action[]>(initial)
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  useAutosave(async () => {
    setState('saving')
    for (const row of rows) await repo.saveAction(row.id, { text: row.text, cadence: row.cadence, done: row.done })
    setState('saved')
  }, [rows])

  async function add() {
    const created = await repo.createAction(categoryId, '', 'weekly')
    setRows((current) => [...current, created])
  }

  async function reorder(id: string, direction: -1 | 1) {
    const next = moveId(rows.map((row) => row.id), id, direction)
    if (!next) return
    setRows((current) => next.map((itemId, order) => ({ ...current.find((row) => row.id === itemId)!, order })))
    await repo.reorder('actions', categoryId, next)
  }

  return (
    <EditorFrame categoryKey={categoryKey} title={de.blocks.strategy} state={state}>
      <Prompts items={PROMPTS.strategy} />
      {rows.map((row) => (
        <article key={row.id} className="card space-y-2 p-3">
          <label className="sr-only" htmlFor={`action-${row.id}`}>{de.blocks.strategy}</label>
          <textarea id={`action-${row.id}`} className="writing field min-h-16" placeholder={de.editor.actionPlaceholder} value={row.text} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, text: event.target.value } : item))} />
          <label className="flex items-center justify-between gap-3 text-sm">
            <span className="text-soft">{de.editor.cadence}</span>
            <select className="field w-auto py-2" value={row.cadence} aria-label={de.editor.cadence} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, cadence: event.target.value as Cadence } : item))}>
              <option value="once">{de.editor.once}</option>
              <option value="daily">{de.editor.daily}</option>
              <option value="weekly">{de.editor.weekly}</option>
            </select>
          </label>
          <div className="flex gap-2">
            <button type="button" className="btn btn-ghost" aria-label={de.editor.moveUp} onClick={() => void reorder(row.id, -1)}>↑</button>
            <button type="button" className="btn btn-ghost" aria-label={de.editor.moveDown} onClick={() => void reorder(row.id, 1)}>↓</button>
            <button
              type="button"
              className="btn btn-quiet ml-auto"
              onClick={() => {
                setRows((current) => current.filter((item) => item.id !== row.id))
                void repo.softDelete('actions', row.id)
                notify(de.editor.removeAction, () => {
                  void repo.restore('actions', row.id)
                  setRows((current) => [...current, row])
                })
              }}
            >
              {de.delete}
            </button>
          </div>
        </article>
      ))}
      <button className="btn btn-ghost btn-block" type="button" onClick={() => void add()}>{de.editor.addAction}</button>
    </EditorFrame>
  )
}

function EditorFrame({ categoryKey, title, state, children }: { categoryKey: string; title: string; state: 'idle' | 'saving' | 'saved'; children: ReactNode }) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <NavBar backTo={`/mosaik/${categoryKey}`} backLabel={de.back} title={title} right={<SaveMark state={state} />} />
      <div className="scroll-area flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-2 pb-8">{children}</div>
    </div>
  )
}
