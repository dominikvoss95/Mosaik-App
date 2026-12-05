import { Link } from 'react-router-dom'
import { de } from '@/content/de'
import { backupAge, daysSince, formatLongDate } from '@/data/dates'
import { blockProgress, hasPersonalContent, overallProgress } from '@/data/progress'
import { useApp } from '@/state/AppState'
import { BookIcon } from '@/components/Icons'
import { Collage } from '@/components/Collage'
import { Eyebrow, ProgressRing, SampleNote, useTitle, Wordmark } from '@/components/ui'

export function Mosaik() {
  const { snap } = useApp()
  useTitle(de.nav.mosaik)
  const visible = snap.categories.filter((category) => !category.hidden)
  const progress = overallProgress(snap.categories, snap)
  const age = backupAge(snap.meta.lastBackupAt)
  const showBackup = hasPersonalContent(snap) && (snap.meta.lastBackupAt === null || (daysSince(snap.meta.lastBackupAt) ?? 0) >= 7)

  return (
    <div className="pt-[max(0.75rem,env(safe-area-inset-top))] pb-4">
      <header className="flex items-start justify-between px-5">
        <div>
          <Eyebrow>{formatLongDate()}</Eyebrow>
          <Wordmark>{de.appName}</Wordmark>
        </div>
        <Link to="/gesamtbild" aria-label={de.mosaik.gesamtbild} className="mt-2 grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-soft">
          <BookIcon />
        </Link>
      </header>
      <section className="card mx-4 mt-3 px-3.5 py-3 shadow-[var(--shadow)]">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-medium text-soft">{de.mosaik.stand}</span>
          <span className="display text-base">
            {progress.done} {de.mosaik.of} {progress.total} {de.mosaik.blocks}
          </span>
        </div>
        <div className="bar mt-2.5">
          <span style={{ width: progress.total ? `${(progress.done / progress.total) * 100}%` : '0%' }} />
        </div>
        <p className="mt-2 text-[11.5px] text-mute">
          {progress.areasStarted} {de.mosaik.started}
          {snap.meta.sampleLoaded ? ` · ${de.example}` : ''}
        </p>
      </section>
      {snap.meta.sampleLoaded && <SampleNote />}
      {showBackup && (
        <p className="mx-4 mt-3 rounded-2xl bg-paper-deep px-3 py-2 text-sm text-soft">
          <Link to="/mehr/backup" className="font-semibold text-ink underline">
            {age.stale && snap.meta.lastBackupAt ? de.mosaik.backup : de.mosaik.noBackup}
          </Link>
        </p>
      )}
      {visible.length === 0 ? (
        <p className="mx-5 mt-6 text-sm text-soft">{de.mosaik.hiddenEmpty}</p>
      ) : (
        <section className="mt-3 grid grid-cols-3 gap-2 px-4" data-testid="mosaik-grid">
          {visible.map((category) => {
            const done = blockProgress(category.id, snap).done
            const images = snap.images.filter((image) => image.categoryId === category.id)
            return (
              <Link key={category.id} to={`/mosaik/${category.key}`} className={`tile ${images.length ? '' : 'is-empty'}`} style={{ ['--tile-accent' as string]: category.accent }}>
                <Collage images={images} />
                <span className="shade" />
                <span className="meta">
                  <h3>{category.title}</h3>
                  <ProgressRing done={done} />
                </span>
              </Link>
            )
          })}
        </section>
      )}
      {progress.done === 0 && !snap.meta.sampleLoaded && <p className="mx-5 mt-3 text-sm text-mute">{de.mosaik.emptyHint}</p>}
    </div>
  )
}
