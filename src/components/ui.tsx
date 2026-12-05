import { Link } from 'react-router-dom'
import { useEffect, type ReactNode } from 'react'
import { de } from '@/content/de'
import { HELP_NUMBERS, HELP_SITE } from '@/content/catalog'
import { CheckIcon, ChevronLeft } from './Icons'

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title === de.appName ? title : `${title} · ${de.appName}`
  }, [title])
}

export function NavBar({
  backTo,
  backLabel,
  title,
  right,
}: {
  backTo: string
  backLabel: string
  title?: string
  right?: ReactNode
}) {
  return (
    <header className="no-print flex items-center gap-1 pr-3 pl-1 pt-[max(0.25rem,env(safe-area-inset-top))]">
      <Link to={backTo} className="flex min-h-11 items-center pr-2 text-[17px] text-brand">
        <ChevronLeft />
        <span>{backLabel}</span>
      </Link>
      <h1 className="min-w-0 flex-1 truncate text-center text-[17px] font-semibold">{title}</h1>
      <div className="min-w-16 text-right text-sm font-medium text-good">{right}</div>
    </header>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[13px] font-medium text-mute">{children}</p>
}

export function Wordmark({ children }: { children: ReactNode }) {
  return <h1 className="display mt-0.5 text-[2rem] leading-tight">{children}</h1>
}

export function HelpNumbers() {
  return (
    <div className="mt-3 flex flex-col gap-1.5">
      {HELP_NUMBERS.map((number) => (
        <a key={number.tel} href={`tel:${number.tel}`} className="flex min-h-11 items-center justify-between rounded-[13px] bg-surface px-3 text-[15px] font-semibold">
          {number.label}
          <span className="text-[11.5px] font-medium text-mute">{number.note}</span>
        </a>
      ))}
    </div>
  )
}

export function HelpCard() {
  return (
    <section className="mx-4 mt-3 rounded-[20px] border border-[color-mix(in_srgb,var(--now)_25%,var(--line))] bg-now-soft px-4 py-3.5">
      <h2 className="display text-xl">{de.more.helpTitle}</h2>
      <p className="mt-1 text-[13px] leading-snug text-soft">{de.more.helpBody}</p>
      <HelpNumbers />
      <p className="mt-2 text-[11.5px] leading-snug text-mute">{de.notTherapy}</p>
      <a className="mt-2 inline-block text-sm font-semibold text-now underline" href={HELP_SITE} target="_blank" rel="noreferrer">
        {de.more.helpSite}
      </a>
    </section>
  )
}

export function HelpLine() {
  return (
    <p className="text-center text-xs text-mute">
      {de.helpInline}:{' '}
      <Link to="/mehr/hilfe" className="font-medium text-soft underline">
        {de.helpFind}
      </Link>
      {' · '}
      <a className="font-medium text-soft underline" href="tel:116123">
        116 123
      </a>
    </p>
  )
}

export function Prompts({ items }: { items: readonly string[] }) {
  return (
    <details className="rounded-2xl bg-paper-deep px-3 py-2">
      <summary className="min-h-11 cursor-pointer list-none py-2 text-sm font-medium text-soft">{de.editor.prompts}</summary>
      <ul className="mb-2 list-disc space-y-1 pl-4 text-sm text-soft">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </details>
  )
}

export function ProgressRing({ done }: { done: number }) {
  const radius = 10.2
  const circumference = 2 * Math.PI * radius
  if (done >= 4) {
    return (
      <span className="done-check" aria-label="4 von 4">
        <CheckIcon />
      </span>
    )
  }
  return (
    <svg className="h-7 w-7 shrink-0" viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r={radius} fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="3" />
      {done > 0 && (
        <circle
          cx="14"
          cy="14"
          r={radius}
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${circumference * (done / 4)} ${circumference}`}
          transform="rotate(-90 14 14)"
        />
      )}
      <text x="14" y="18" textAnchor="middle" fill="white" fontSize="9" fontWeight="600" fontFamily="Inter, sans-serif">
        {done}
      </text>
    </svg>
  )
}

export function Pill({ done, children }: { done: boolean; children: ReactNode }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${done ? 'bg-[color-mix(in_srgb,var(--good)_16%,var(--surface))] text-good' : 'bg-paper-deep text-mute'}`}>
      {children}
    </span>
  )
}

export function SampleNote() {
  return <p className="mx-4 mt-3 rounded-2xl bg-fut-soft px-3 py-2 text-sm text-ink">{de.mosaik.sample}</p>
}
