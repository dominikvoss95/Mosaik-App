import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { BODY_STEPS, PAUSE_STEPS, PRACTICES } from '@/content/catalog'
import { de } from '@/content/de'
import { localDate } from '@/data/dates'
import { useApp } from '@/state/AppState'
import { CloseIcon } from '@/components/Icons'
import { useTitle } from '@/components/ui'

export function Exercise() {
  const { key } = useParams()
  const practice = PRACTICES.find((item) => item.key === key)
  useTitle(practice?.title ?? de.today.exercises)
  if (!practice) return <Navigate to="/heute" replace />
  if (practice.key === 'atem') return <Breath minutes={practice.minutes} title={practice.title} />
  if (practice.key === 'koerper') return <Stepped practiceKey="koerper" title={practice.title} minutes={practice.minutes} steps={BODY_STEPS.map((text) => ({ text, write: false }))} hint={de.exercise.bodyHint} />
  if (practice.key === 'pause') return <Stepped practiceKey="pause" title={practice.title} minutes={practice.minutes} steps={PAUSE_STEPS} hint="" />
  return <Thanks title={practice.title} minutes={practice.minutes} />
}

function useReturnTo() {
  const location = useLocation()
  const state = location.state as { returnTo?: string } | null
  return state?.returnTo || '/heute'
}

function ExerciseChrome({ title, children }: { title: string; children: ReactNode }) {
  const returnTo = useReturnTo()
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-[linear-gradient(180deg,#EAF1E8_0%,#D4E3D6_70%,#C3D8C7_100%)] text-ink dark:bg-[linear-gradient(180deg,#151F19,#1C2A22_70%,#223329)]">
      <header className="flex items-center justify-between px-3 pt-[max(0.4rem,env(safe-area-inset-top))]">
        <Link to={returnTo} className="grid h-8 w-8 place-items-center rounded-full bg-white/55 dark:bg-white/10" aria-label={de.close}>
          <CloseIcon />
        </Link>
        <h1 className="text-[15px] font-semibold">{title}</h1>
        <span className="w-8" />
      </header>
      {children}
    </div>
  )
}

function useTimer(totalSeconds: number) {
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(true)
  const accrued = useRef(0)
  const started = useRef<number | null>(null)
  useEffect(() => {
    if (!running) return
    started.current = Date.now()
    const id = window.setInterval(() => {
      const extra = started.current ? (Date.now() - started.current) / 1000 : 0
      setElapsed(Math.min(totalSeconds, accrued.current + extra))
    }, 200)
    return () => {
      if (started.current) accrued.current += (Date.now() - started.current) / 1000
      started.current = null
      window.clearInterval(id)
    }
  }, [running, totalSeconds])
  return {
    elapsed,
    left: Math.max(0, Math.ceil(totalSeconds - elapsed)),
    running,
    toggle: () => setRunning((value) => !value),
    done: elapsed >= totalSeconds - 0.2,
  }
}

function formatClock(seconds: number) {
  const mins = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${mins}:${String(rest).padStart(2, '0')}`
}

function Breath({ title, minutes }: { title: string; minutes: number }) {
  const timer = useTimer(minutes * 60)
  const { repo } = useApp()
  const navigate = useNavigate()
  const returnTo = useReturnTo()
  const saved = useRef(false)
  const cycle = 12
  const into = timer.elapsed % cycle
  const phase = into < 4 ? 'in' : into < 6 ? 'hold' : 'out'
  const progress = phase === 'in' ? into / 4 : phase === 'hold' ? 1 : (into - 6) / 6
  const scale = phase === 'hold' ? 1 : phase === 'in' ? 0.78 + 0.22 * progress : 1 - 0.22 * progress
  const label = phase === 'in' ? de.exercise.breathIn : phase === 'hold' ? de.exercise.breathHold : de.exercise.breathOut
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  async function finish(completed: boolean) {
    if (saved.current) return
    saved.current = true
    await repo.recordPractice('atem', new Date(Date.now() - timer.elapsed * 1000).toISOString(), completed, Math.round(timer.elapsed))
    navigate(returnTo)
  }

  useEffect(() => {
    if (timer.done) void finish(true)
    // finish liest den aktuellen Timerstand.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.done])

  return (
    <ExerciseChrome title={title}>
      <div className="flex min-h-0 flex-1 flex-col items-center px-6">
        <div className="relative mt-8 grid h-64 w-64 place-items-center">
          <div
            className="absolute inset-6 rounded-full bg-now shadow-[0_0_0_18px_color-mix(in_srgb,var(--now)_22%,transparent)]"
            style={{ transform: `scale(${reduce ? 1 : scale})` }}
          />
          <div className="relative text-center text-[var(--on-now)]">
            <p className="display text-3xl">{label}</p>
            <p className="mt-1 text-sm">{formatClock(timer.left)}</p>
          </div>
        </div>
        <p className="mt-6 max-w-xs text-center text-sm text-soft">{de.exercise.breathHint}</p>
        <div className="mt-auto flex w-full gap-2 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" className="btn btn-ghost flex-1" onClick={timer.toggle}>{timer.running ? de.exercise.pause : de.exercise.resume}</button>
          <button type="button" className="btn btn-now flex-1" onClick={() => void finish(timer.done)}>{de.exercise.end}</button>
        </div>
      </div>
    </ExerciseChrome>
  )
}

function Stepped({
  practiceKey,
  title,
  minutes,
  steps,
  hint,
}: {
  practiceKey: string
  title: string
  minutes: number
  steps: { kicker?: string; text: string; write: boolean }[]
  hint: string
}) {
  const timer = useTimer(minutes * 60)
  const { repo } = useApp()
  const navigate = useNavigate()
  const returnTo = useReturnTo()
  const [step, setStep] = useState(0)
  const [notes, setNotes] = useState<string[]>(() => steps.map(() => ''))
  const hold = useRef(false)
  const saved = useRef(false)
  const stepLength = (minutes * 60) / steps.length
  useEffect(() => {
    if (hold.current) return
    const auto = Math.min(steps.length - 1, Math.floor(timer.elapsed / stepLength))
    setStep((current) => Math.max(current, auto))
  }, [stepLength, steps.length, timer.elapsed])
  const current = steps[step]!

  async function finish() {
    if (saved.current) return
    saved.current = true
    await repo.recordPractice(practiceKey, new Date().toISOString(), timer.done || step === steps.length - 1, Math.round(timer.elapsed))
    const text = notes.map((note) => note.trim()).filter(Boolean).join('\n')
    if (text && practiceKey === 'pause') await repo.saveCheckIn(localDate(), { gratitude: text })
    navigate(returnTo)
  }

  return (
    <ExerciseChrome title={title}>
      <div className="flex min-h-0 flex-1 flex-col px-5">
        <p className="mt-3 text-[11px] font-semibold tracking-[0.08em] text-now uppercase">{de.exercise.step} {step + 1} {de.exercise.of} {steps.length}</p>
        <h2 className="display mt-2 text-[1.7rem] leading-snug">{current.text}</h2>
        {hint && <p className="mt-2 text-sm text-soft">{hint}</p>}
        {current.write && (
          <textarea className="writing field mt-4 min-h-28 bg-surface" value={notes[step]} onChange={(event) => setNotes((all) => all.map((item, index) => index === step ? event.target.value : item))} />
        )}
        <p className="mt-4 text-sm text-soft">{formatClock(timer.left)} {de.exercise.remaining}</p>
        <div className="mt-auto flex gap-2 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => { hold.current = true; setStep((value) => Math.max(0, value - 1)) }}>{de.back}</button>
          {step < steps.length - 1 ? (
            <button type="button" className="btn btn-now flex-[1.4]" onClick={() => { hold.current = false; setStep((value) => Math.min(steps.length - 1, value + 1)) }}>{de.next}</button>
          ) : (
            <button type="button" className="btn btn-now flex-[1.4]" onClick={() => void finish()}>{de.done}</button>
          )}
        </div>
        <button type="button" className="btn btn-quiet mb-[max(0.5rem,env(safe-area-inset-bottom))]" onClick={() => void finish()}>{de.exercise.end}</button>
      </div>
    </ExerciseChrome>
  )
}

function Thanks({ title, minutes }: { title: string; minutes: number }) {
  const timer = useTimer(minutes * 60)
  const { repo, snap } = useApp()
  const navigate = useNavigate()
  const returnTo = useReturnTo()
  const [lines, setLines] = useState(['', '', ''])
  const prompts = [de.exercise.thanks1, de.exercise.thanks2, de.exercise.thanks3]
  const saved = useRef(false)

  async function finish() {
    if (saved.current) return
    saved.current = true
    const text = lines.map((line) => line.trim()).filter(Boolean).join('\n')
    const today = localDate()
    const existing = snap.checkIns.find((item) => item.date === today)?.gratitude.trim() ?? ''
    if (text) await repo.saveCheckIn(today, { gratitude: existing ? `${existing}\n${text}` : text })
    await repo.recordPractice('dank', new Date().toISOString(), true, Math.round(timer.elapsed))
    navigate(returnTo)
  }

  return (
    <ExerciseChrome title={title}>
      <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 pt-4">
        {prompts.map((prompt, index) => (
          <label key={prompt} className="block text-sm text-soft">
            {prompt}
            <textarea className="writing field mt-1 min-h-16 bg-surface" value={lines[index]} onChange={(event) => setLines((all) => all.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} />
          </label>
        ))}
        <p className="text-sm text-mute">{formatClock(timer.left)} {de.exercise.remaining}</p>
        <button type="button" className="btn btn-now btn-block mt-auto mb-[max(1rem,env(safe-area-inset-bottom))]" onClick={() => void finish()}>{de.exercise.thanksSave}</button>
      </div>
    </ExerciseChrome>
  )
}
