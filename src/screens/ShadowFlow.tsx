import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { FIGURES, JUNG_QUOTE, SHADOW_QUESTIONS } from '@/content/catalog'
import { de } from '@/content/de'
import type { ShadowField, ShadowWork } from '@/data/types'
import { useAutosave } from '@/hooks/useAutosave'
import { useApp } from '@/state/AppState'
import { PauseIcon } from '@/components/Icons'
import { HelpLine, useTitle } from '@/components/ui'

export function ShadowFlow() {
  const { id = '', step = 'intro' } = useParams()
  const { snap, repo, notify, confirm, refresh } = useApp()
  const navigate = useNavigate()
  const work = snap.shadowWorks.find((item) => item.id === id)
  const [draft, setDraft] = useState<ShadowWork | null>(work ?? null)
  const [paused, setPaused] = useState(false)
  const [bridge, setBridge] = useState(false)
  const [breaths, setBreaths] = useState(0)
  useTitle(de.shadow.title)

  useAutosave(async () => {
    if (!draft) return
    await repo.updateShadowWork(draft.id, pick(draft))
  }, [draft])

  if (!work || !draft) return <Navigate to="/spiegel" replace />
  if (draft.id !== work.id) {
    setDraft(work)
    return null
  }

  const figure = FIGURES.find((item) => item.key === draft.figureKey)
  const base = `/spiegel/arbeit/${draft.id}`

  async function persist(patch: Partial<ShadowWork>, to: string) {
    if (!draft) return
    const next: ShadowWork = { ...draft, ...patch, id: draft.id }
    setDraft(next)
    await repo.updateShadowWork(next.id, pick(next))
    navigate(to)
  }

  async function endToday() {
    await persist({ status: 'paused' }, '/spiegel')
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-[linear-gradient(180deg,color-mix(in_srgb,var(--past-soft)_80%,var(--bg)),var(--bg)_46%)]">
      {step === 'intro' && (
        <div className="flex min-h-0 flex-1 flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" className="self-start text-sm font-medium text-past" onClick={() => navigate('/spiegel')}>{de.back}</button>
          <p className="mt-4 text-center text-[11px] font-semibold tracking-[0.08em] text-past uppercase">{de.shadow.kicker}</p>
          <h1 className="display mt-1 text-center text-[1.85rem] leading-tight">{de.shadow.title}</h1>
          <p className="mt-2 text-center text-sm text-mute">{figure ? `${de.shadow.startPoint}: ${figure.title}` : de.shadow.ownStart}{draft.sample ? ` · ${de.example}` : ''}</p>
          <blockquote className="card relative mt-4 p-4">
            <p className="display text-[1.05rem] leading-snug">„{JUNG_QUOTE}“</p>
            <footer className="mt-2 text-xs font-semibold text-mute">C. G. Jung</footer>
          </blockquote>
          <ul className="card mt-3 divide-y divide-line px-3">
            {de.shadow.facts.map((fact) => (
              <li key={fact} className="py-2.5 text-[13.5px] leading-snug text-soft">{fact}</li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-2 pt-4">
            <button type="button" className="btn btn-past btn-block" onClick={() => void persist({ status: 'active' }, `${base}/frage`)}>{de.shadow.toQuestion}</button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => navigate(`${base}/boden`)}>{de.shadow.arrive}</button>
            <button type="button" className="btn btn-quiet btn-block" onClick={() => void endToday()}>{de.later}</button>
            <HelpLine />
          </div>
        </div>
      )}

      {step === 'boden' && (
        <Ground
          title={de.shadow.groundTitle}
          body={de.shadow.groundBody}
          breaths={breaths}
          onBreath={() => setBreaths((value) => Math.min(3, value + 1))}
          onSkip={() => void persist({ groundedIn: true }, `${base}/frage`)}
          onNext={() => void persist({ groundedIn: true }, `${base}/frage`)}
        />
      )}

      {step === 'frage' && (
        <Question
          draft={draft}
          figureTitle={figure?.title}
          paused={paused}
          onChange={(field, value) => setDraft((current) => current ? { ...current, [field]: value } : current)}
          onPause={() => setPaused(true)}
          onResume={() => setPaused(false)}
          onEnd={() => void endToday()}
          onBack={() => {
            if (draft.currentQuestion <= 1) navigate(`${base}/intro`)
            else void persist({ currentQuestion: draft.currentQuestion - 1 }, `${base}/frage`)
          }}
          onNext={() => {
            if (draft.currentQuestion >= 9) void persist({ status: 'complete', currentQuestion: 9 }, `${base}/steckbrief`)
            else void persist({ currentQuestion: draft.currentQuestion + 1, status: 'active' }, `${base}/frage`)
          }}
        />
      )}

      {step === 'steckbrief' && (
        <article className="flex min-h-0 flex-1 flex-col">
          <div className="scroll-area min-h-0 flex-1 overflow-y-auto px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-4">
            <button type="button" className="text-sm font-medium text-past" onClick={() => navigate('/spiegel')}>{de.mirror.title}</button>
            <h1 className="display mt-2 text-[1.7rem]">{draft.lovingName || de.shadow.ownStart}</h1>
            <p className="mt-1 text-sm text-mute">{figure?.title ?? de.shadow.ownStart}{draft.sample ? ` · ${de.example}` : ''}</p>
            <div className="card mt-3 overflow-hidden">
              {SHADOW_QUESTIONS.map((question) => (
                <div key={question.n} className={`px-3 py-2 ${question.n === 3 || question.n === 9 ? 'bg-[color-mix(in_srgb,var(--past-soft)_80%,var(--surface))]' : ''} ${question.n > 1 ? 'border-t border-line' : ''}`}>
                  <p className="text-[10px] font-semibold tracking-wide text-mute uppercase">{question.n}. {question.ask}</p>
                  <p className="mt-0.5 text-[13.5px] leading-snug">{draft[question.field].trim() || de.shadow.leftOpen}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2">
              {work.linkedBeliefId ? (
                <p className="text-sm text-past">{de.shadow.linked}. <Link className="font-semibold underline" to={areaPath(snapCategoryKey(snap.categories, work.linkedCategoryId))}>{de.shadow.seeArea}</Link></p>
              ) : (
                <button type="button" className="btn btn-past btn-block" onClick={() => setBridge(true)}>{de.shadow.toMosaic}</button>
              )}
              <button type="button" className="btn btn-ghost btn-block" onClick={() => navigate(`${base}/schluss`)}>{de.shadow.close}</button>
              <button type="button" className="btn btn-quiet btn-block" onClick={() => void persist({ status: 'active', currentQuestion: 1 }, `${base}/frage`)}>{de.shadow.editAnswers}</button>
              <button
                type="button"
                className="btn btn-quiet btn-block"
                onClick={() => {
                  void repo.createShadowWork(draft.figureKey).then(async (created) => {
                    await refresh()
                    navigate(`/spiegel/arbeit/${created.id}/intro`)
                  })
                }}
              >
                {de.shadow.another}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-block"
                onClick={() => {
                  void confirm({ title: de.shadow.deleteWork, body: de.mirror.lockNote, confirmLabel: de.delete, danger: true }).then(async (yes) => {
                    if (!yes) return
                    await repo.softDelete('shadowWorks', draft.id)
                    notify(de.shadow.deleted, () => void repo.restore('shadowWorks', draft.id))
                    navigate('/spiegel')
                  })
                }}
              >
                {de.shadow.deleteWork}
              </button>
            </div>
          </div>
          {bridge && (
            <Bridge
              draft={draft}
              onClose={() => setBridge(false)}
              onKeep={() => setBridge(false)}
            />
          )}
        </article>
      )}

      {step === 'schluss' && (
        <Ground
          title={de.shadow.groundTitle}
          body={de.shadow.groundAfter}
          breaths={breaths}
          onBreath={() => setBreaths((value) => Math.min(3, value + 1))}
          onSkip={() => navigate('/spiegel')}
          onNext={() => navigate('/heute/uebung/atem', { state: { returnTo: '/spiegel' } })}
        />
      )}
      {paused && (
        <div className="absolute inset-0 z-30 grid place-items-end bg-black/45 p-4">
          <div className="card w-full p-4" role="dialog" aria-modal="true" aria-labelledby="pause-title">
            <h2 id="pause-title" className="display text-2xl">{de.shadow.pauseTitle}</h2>
            <p className="mt-2 text-sm text-soft">{de.shadow.pauseBody}</p>
            <button type="button" className="btn btn-past btn-block mt-4" onClick={() => setPaused(false)}>{de.exercise.resume}</button>
            <button type="button" className="btn btn-quiet btn-block" onClick={() => void endToday()}>{de.endToday}</button>
          </div>
        </div>
      )}
    </div>
  )
}

function pick(work: ShadowWork): Partial<ShadowWork> {
  return {
    lovingName: work.lovingName,
    originStory: work.originStory,
    beliefs: work.beliefs,
    protectsFrom: work.protectsFrom,
    signsPatterns: work.signsPatterns,
    traitsFeelings: work.traitsFeelings,
    costs: work.costs,
    manageHow: work.manageHow,
    potential: work.potential,
    currentQuestion: work.currentQuestion,
    status: work.status,
    groundedIn: work.groundedIn,
  }
}

function snapCategoryKey(categories: { id: string; key: string }[], id: string | null) {
  return categories.find((category) => category.id === id)?.key ?? ''
}

function areaPath(key: string) {
  return key ? `/mosaik/${key}` : '/mosaik'
}

function Question({
  draft,
  figureTitle,
  paused,
  onChange,
  onPause,
  onResume,
  onEnd,
  onBack,
  onNext,
}: {
  draft: ShadowWork
  figureTitle?: string
  paused: boolean
  onChange: (field: ShadowField, value: string) => void
  onPause: () => void
  onResume: () => void
  onEnd: () => void
  onBack: () => void
  onNext: () => void
}) {
  const question = SHADOW_QUESTIONS[draft.currentQuestion - 1] ?? SHADOW_QUESTIONS[0]!
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between px-3 pt-[max(0.35rem,env(safe-area-inset-top))]">
        <button type="button" className="min-h-11 text-sm font-medium text-past" onClick={onEnd}>{de.endToday}</button>
        <button type="button" className="flex min-h-11 items-center gap-1 text-sm font-medium text-past" onClick={paused ? onResume : onPause}>
          <PauseIcon /> {de.pause}
        </button>
      </div>
      <div className="mx-5 mt-1 flex gap-1" aria-hidden="true">
        {SHADOW_QUESTIONS.map((item) => (
          <i key={item.n} className={`h-1 flex-1 rounded-full ${item.n < draft.currentQuestion ? 'bg-past' : item.n === draft.currentQuestion ? 'bg-[color-mix(in_srgb,var(--past)_60%,white)]' : 'bg-paper-deep'}`} />
        ))}
      </div>
      <div className="scroll-area min-h-0 flex-1 overflow-y-auto px-5 pt-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-past">{de.shadow.question} {question.n} {de.shadow.of9}</p>
          {figureTitle && <span className="rounded-full bg-past-soft px-2 py-0.5 text-[11px] font-semibold text-past">{figureTitle}</span>}
        </div>
        <h1 className="display mt-2 text-2xl leading-snug">{question.ask}</h1>
        <p className="mt-2 text-[13px] leading-snug text-mute">{question.hint}</p>
        <label className="sr-only" htmlFor="shadow-answer">{question.ask}</label>
        <textarea
          id="shadow-answer"
          data-testid="question-input"
          className={`writing field mt-3 bg-surface ${question.n === 1 ? 'min-h-24 text-[1.35rem]' : 'min-h-40'}`}
          value={draft[question.field]}
          onChange={(event) => onChange(question.field, event.target.value)}
        />
        <p className="mt-3 rounded-2xl bg-past-soft px-3 py-2 text-[12.5px] leading-snug text-soft">{de.shadow.pace}</p>
      </div>
      <div className="px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost flex-1" onClick={onBack}>{de.back}</button>
          <button type="button" className="btn btn-past flex-[1.4]" data-testid="question-next" onClick={onNext}>{question.n === 9 ? de.shadow.profile : de.next}</button>
        </div>
        <div className="mt-2"><HelpLine /></div>
      </div>
    </div>
  )
}

function Ground({
  title,
  body,
  breaths,
  onBreath,
  onSkip,
  onNext,
}: {
  title: string
  body: string
  breaths: number
  onBreath: () => void
  onSkip: () => void
  onNext: () => void
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <h1 className="display text-center text-3xl">{title}</h1>
      <p className="mt-3 text-center text-soft">{body}</p>
      <button type="button" className="btn btn-past mx-auto mt-8 h-28 w-28 rounded-full" onClick={onBreath} aria-label={de.shadow.breathCount}>
        {breaths} / 3
      </button>
      <p className="mt-3 text-center text-sm text-mute">{de.shadow.breathCount}</p>
      <div className="mt-auto flex flex-col gap-2">
        <button type="button" className="btn btn-past btn-block" onClick={onNext}>{de.next}</button>
        <button type="button" className="btn btn-quiet btn-block" onClick={onSkip}>{de.skip}</button>
        <HelpLine />
      </div>
    </div>
  )
}

function Bridge({ draft, onClose, onKeep }: { draft: ShadowWork; onClose: () => void; onKeep: () => void }) {
  const { snap, repo, notify } = useApp()
  const navigate = useNavigate()
  const visible = snap.categories.filter((category) => !category.hidden)
  const [categoryId, setCategoryId] = useState('')
  const [oldText, setOldText] = useState(draft.beliefs)
  const [newText, setNewText] = useState(draft.potential)
  const oldOk = oldText.trim().length > 0
  const newOk = newText.trim().length > 0

  async function apply(takeOld: boolean, takeNew: boolean) {
    if (!categoryId) return
    const belief = await repo.applyBridge({
      shadowWorkId: draft.id,
      categoryId,
      takeOld,
      takeNew,
      oldText,
      newText,
    })
    if (!belief) return
    notify(de.shadow.bridged)
    const key = visible.find((category) => category.id === categoryId)?.key
    if (key) navigate(`/mosaik/${key}`)
    else onClose()
  }

  return (
    <div className="absolute inset-0 z-30 flex items-end bg-black/45">
      <div className="max-h-[92%] w-full overflow-y-auto rounded-t-[28px] bg-paper px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]" role="dialog" aria-modal="true" aria-labelledby="bridge-title">
        <h2 id="bridge-title" className="display text-2xl">{de.shadow.bridgeTitle}</h2>
        <p className="mt-1 text-sm text-soft">{de.shadow.bridgeBody}</p>
        {!oldOk && !newOk ? (
          <p className="mt-3 text-sm text-soft">{de.shadow.emptyBoth}</p>
        ) : (
          <>
            <label className="mt-3 block text-[10px] font-semibold tracking-wide text-mute uppercase" htmlFor="bridge-old">{de.blocks.hindering}</label>
            <textarea id="bridge-old" className="writing field mt-1 min-h-16 bg-surface" value={oldText} onChange={(event) => setOldText(event.target.value)} />
            <label className="mt-3 block text-[10px] font-semibold tracking-wide text-mute uppercase" htmlFor="bridge-new">{de.blocks.strengthening}</label>
            <textarea id="bridge-new" className="writing field mt-1 min-h-16 bg-surface" value={newText} onChange={(event) => setNewText(event.target.value)} />
            <p className="mt-3 text-xs font-semibold text-mute">{de.shadow.pickArea}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {visible.map((category) => (
                <button key={category.id} type="button" aria-pressed={categoryId === category.id} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium ${categoryId === category.id ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-soft'}`} onClick={() => setCategoryId(category.id)}>
                  <i className="h-2 w-2 rounded-full" style={{ background: category.accent }} />
                  {category.title}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="mt-4 flex flex-col gap-2">
          <button type="button" className="btn btn-past btn-block" disabled={!categoryId || !oldOk || !newOk} onClick={() => void apply(true, true)}>{de.shadow.both}</button>
          <button type="button" className="btn btn-ghost btn-block" disabled={!categoryId || !oldOk} onClick={() => void apply(true, false)}>{de.shadow.onlyOld}</button>
          <button type="button" className="btn btn-ghost btn-block" disabled={!categoryId || !newOk} onClick={() => void apply(false, true)}>{de.shadow.onlyNew}</button>
          <button type="button" className="btn btn-quiet btn-block" onClick={onKeep}>{de.shadow.neither}</button>
        </div>
      </div>
    </div>
  )
}
