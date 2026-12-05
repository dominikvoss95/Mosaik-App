import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { APP_VERSION } from '@/version'
import { de } from '@/content/de'
import { backupAge } from '@/data/dates'
import type { ThemePref } from '@/data/types'
import { formatBytes } from '@/lib/download'
import { useApp } from '@/state/AppState'
import { ChevronRight } from '@/components/Icons'
import { Eyebrow, HelpCard, useTitle, Wordmark } from '@/components/ui'

export function Mehr() {
  const { snap, repo, notify, confirm } = useApp()
  useTitle(de.more.title)
  const [storage, setStorage] = useState<{ usage: number | null; persisted: boolean | null }>({ usage: null, persisted: null })
  useEffect(() => {
    void repo.storageEstimate().then((estimate) => setStorage({ usage: estimate.usage, persisted: estimate.persisted }))
  }, [repo, snap])
  const age = backupAge(snap.meta.lastBackupAt)

  async function reset() {
    const yes = await confirm({ title: de.more.resetTitle, body: de.more.resetBody, confirmLabel: de.more.resetConfirm, danger: true })
    if (!yes) return
    await repo.resetAll()
    notify(de.more.resetDone)
  }

  return (
    <div className="pt-[max(0.75rem,env(safe-area-inset-top))] pb-8">
      <header className="px-5">
        <Eyebrow>{de.more.kicker}</Eyebrow>
        <Wordmark>{de.more.title}</Wordmark>
      </header>
      <HelpCard />
      <section className="card mx-4 mt-3 overflow-hidden">
        <Row to="/hub" label={de.more.hub} />
        <Row to="/gesamtbild" label={de.more.book} />
        <Row to="/mehr/backup" label={de.more.backup} value={age.label} testid="backup-link" />
        <Row to="/mehr/bereiche" label={de.more.areas} />
        <Row to="/mehr/hilfe" label={de.helpFind} />
        <Row to="/mehr/datenschutz" label={de.more.legal} />
      </section>
      <fieldset className="card mx-4 mt-3 p-3">
        <legend className="px-1 text-sm font-semibold">{de.more.appearance}</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {(['light', 'dark', 'system'] as ThemePref[]).map((theme) => (
            <button
              key={theme}
              type="button"
              data-testid={`theme-${theme}`}
              aria-pressed={snap.meta.theme === theme}
              className={`btn ${snap.meta.theme === theme ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => void repo.setTheme(theme)}
            >
              {theme === 'light' ? de.more.light : theme === 'dark' ? de.more.dark : de.more.system}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="card mx-4 mt-3 flex items-center justify-between gap-3 px-3 py-3 text-sm">
        <span>
          <span className="block font-semibold">{de.more.reminder}</span>
          <span className="text-xs text-mute">{de.more.reminderHint}</span>
        </span>
        <input
          type="time"
          className="field w-auto py-2"
          value={snap.meta.reminderTime ?? ''}
          aria-label={de.more.reminder}
          onChange={(event) => void repo.setReminder(event.target.value || null)}
        />
      </label>
      <section className="card mx-4 mt-3 p-3">
        <p className="text-sm text-soft">{de.more.sampleHint}</p>
        {snap.meta.sampleLoaded ? (
          <button type="button" className="btn btn-ghost btn-block mt-3" data-testid="sample-clear" onClick={() => void repo.clearSample().then(() => notify(de.more.sampleCleared))}>
            {de.more.sampleClear}
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-block mt-3" data-testid="sample-load" onClick={() => void repo.loadSample().then(() => notify(de.more.sampleLoaded))}>
            {de.more.sampleLoad}
          </button>
        )}
      </section>
      <section className="card mx-4 mt-3 p-3 text-sm">
        <p className="font-semibold">{de.more.lock}</p>
        <p className="mt-1 text-soft">{de.more.lockHint}</p>
      </section>
      <p className="mx-5 mt-4 text-center text-xs leading-relaxed text-mute">{de.more.install}</p>
      <p className="mx-5 mt-2 text-center text-xs text-mute">
        {de.more.storage}
        {storage.usage !== null ? ` · ${formatBytes(storage.usage)}` : ''}. {storage.persisted ? de.more.persisted : de.more.persistNo}
      </p>
      <p className="mt-2 text-center text-xs text-mute">{de.more.version} {APP_VERSION}</p>
      <button type="button" className="btn btn-danger btn-block mx-auto mt-4 max-w-[calc(100%-2rem)]" onClick={() => void reset()}>{de.more.reset}</button>
      <p className="mx-6 mt-4 text-center text-[11.5px] leading-relaxed text-mute">{de.notTherapy}</p>
    </div>
  )
}

function Row({ to, label, value, testid }: { to: string; label: string; value?: string; testid?: string }) {
  return (
    <Link to={to} data-testid={testid} className="flex min-h-12 items-center gap-3 border-b border-line px-3 text-[15px] last:border-b-0">
      <span className="flex-1">{label}</span>
      {value && <span className="text-[13px] text-mute">{value}</span>}
      <ChevronRight />
    </Link>
  )
}
