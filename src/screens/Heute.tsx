import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PRACTICES } from '@/content/catalog'
import { de } from '@/content/de'
import { formatLongDate, localDate } from '@/data/dates'
import { todaySteps } from '@/data/progress'
import { useAutosave } from '@/hooks/useAutosave'
import { useApp } from '@/state/AppState'
import { CheckIcon } from '@/components/Icons'
import { Eyebrow, useTitle, Wordmark } from '@/components/ui'

export function Heute() {
  const { snap, repo } = useApp()
  useTitle(de.nav.heute)
  const today = localDate()
  const existing = snap.checkIns.filter((item) => item.date === today).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]
  const [note, setNote] = useState(existing?.note ?? '')
  const [gratitude, setGratitude] = useState(existing?.gratitude ?? '')
  useAutosave(() => repo.saveCheckIn(today, { note, gratitude }), [note, gratitude])
  const steps = todaySteps(snap.actions, snap.checkIns, snap.categories, today)
  const mood = existing?.mood ?? null
  const energy = existing?.energy ?? null

  return (
    <div className="pt-[max(0.75rem,env(safe-area-inset-top))] pb-6">
      <header className="flex items-start justify-between px-5">
        <div>
          <Eyebrow>{formatLongDate()}</Eyebrow>
          <Wordmark>{de.today.title}</Wordmark>
        </div>
        <Link to="/hub" className="mt-2 text-sm font-semibold text-now">{de.today.hub}</Link>
      </header>
      <section className="card mx-4 mt-3 p-3.5">
        <h2 className="text-[15px] font-semibold">{de.today.checkin}</h2>
        <p className="mt-3 text-xs font-medium text-mute">{de.today.mood}</p>
        <div className="mt-2 flex gap-1.5" role="group" aria-label={de.today.mood}>
          {de.moods.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={mood === item.value}
              className={`min-h-12 flex-1 rounded-[13px] text-[10px] font-medium ${mood === item.value ? 'bg-now-soft text-now shadow-[inset_0_0_0_1.5px_var(--now)]' : 'bg-paper-deep text-mute'}`}
              onClick={() => void repo.saveCheckIn(today, { mood: item.value })}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label className="mt-3 block text-xs font-medium text-mute" htmlFor="energy">
          {de.today.energy}{energy === null ? '' : `: ${energy}`}
        </label>
        <input
          id="energy"
          className="mt-2 w-full accent-[var(--now)]"
          type="range"
          min={0}
          max={100}
          value={energy ?? 0}
          aria-valuetext={energy === null ? de.today.energyLow : String(energy)}
          onChange={(event) => void repo.saveCheckIn(today, { energy: Number(event.target.value) })}
        />
        <div className="flex justify-between text-[10.5px] text-mute">
          <span>{de.today.energyLow}</span>
          <span>{de.today.energyHigh}</span>
        </div>
        <label className="mt-3 block text-xs font-medium text-mute" htmlFor="today-note">{de.today.sentence}</label>
        <textarea id="today-note" className="writing field mt-1 min-h-16" placeholder={de.today.sentencePlaceholder} value={note} onChange={(event) => setNote(event.target.value)} />
        <label className="mt-3 block text-xs font-medium text-mute" htmlFor="today-thanks">{de.today.gratitude}</label>
        <textarea id="today-thanks" className="writing field mt-1 min-h-16" placeholder={de.today.gratitudePlaceholder} value={gratitude} onChange={(event) => setGratitude(event.target.value)} />
      </section>
      <section className="card mx-4 mt-2.5 p-3.5">
        <h2 className="text-sm font-semibold">{de.today.steps}</h2>
        {steps.length === 0 && <p className="mt-2 text-sm text-mute">{de.today.stepsEmpty}</p>}
        <ul className="mt-2 space-y-2">
          {steps.map((step) => (
            <li key={step.action.id}>
              <button type="button" className="flex w-full items-center gap-2.5 text-left text-sm" role="checkbox" aria-checked={step.done} onClick={() => void repo.toggleStep(step.action.id, today)}>
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${step.done ? 'border-now bg-now text-[var(--on-now)]' : 'border-line-strong'}`}>
                  {step.done && <CheckIcon />}
                </span>
                <span className={`flex-1 ${step.done ? 'text-mute line-through' : ''}`}>{step.action.text}</span>
                <span className="max-w-24 truncate rounded-full px-2 py-0.5 text-[10px] font-semibold text-ink" style={{ background: `color-mix(in srgb, ${step.category.accent} 24%, var(--surface))` }}>{step.category.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-3 flex items-baseline justify-between px-5">
        <h2 className="text-sm font-semibold">{de.today.exercises}</h2>
        <span className="text-xs text-now">{de.today.allExercises}</span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 px-4">
        {PRACTICES.map((practice) => {
          const last = snap.sessions.find((session) => session.practiceKey === practice.key)
          return (
            <Link key={practice.key} to={`/heute/uebung/${practice.key}`} className="flex min-h-[5.5rem] flex-col justify-between rounded-[15px] bg-now-soft p-2.5 text-ink">
              <span>
                <span className="block text-[12.5px] font-semibold">{practice.title}</span>
                <span className="mt-0.5 block text-[10.5px] text-soft">{practice.minutes} Min. · {practice.summary}</span>
              </span>
              {last && <span className="text-[10px] text-mute">{de.today.last}: {formatLongDate(new Date(last.startedAt))}</span>}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
