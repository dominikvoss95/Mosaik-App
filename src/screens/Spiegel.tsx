import { useNavigate } from 'react-router-dom'
import { FIGURES } from '@/content/catalog'
import { de } from '@/content/de'
import { figureStatus } from '@/data/progress'
import type { ShadowWork } from '@/data/types'
import { useApp } from '@/state/AppState'
import { PlusIcon } from '@/components/Icons'
import { Eyebrow, useTitle, Wordmark } from '@/components/ui'

export function Spiegel() {
  const { snap, repo, refresh } = useApp()
  const navigate = useNavigate()
  useTitle(de.nav.spiegel)
  async function openLatest(figureKey: string | null) {
    const matches = snap.shadowWorks.filter((work) => work.figureKey === figureKey)
    const latest = matches[0]
    if (!latest || (figureKey === null && latest.status === 'complete')) {
      const created = await repo.createShadowWork(figureKey)
      await refresh()
      navigate(`/spiegel/arbeit/${created.id}/intro`)
      return
    }
    navigate(pathFor(latest))
  }

  return (
    <div className="pt-[max(0.75rem,env(safe-area-inset-top))] pb-6">
      <header className="px-5">
        <Eyebrow>{de.mirror.kicker}</Eyebrow>
        <Wordmark>{de.mirror.title}</Wordmark>
      </header>
      <section className="mx-4 mt-3 flex gap-3 rounded-[18px] bg-past-soft p-3">
        <div>
          <p className="text-sm font-semibold">{de.mirror.introTitle}</p>
          <p className="mt-0.5 text-[13px] leading-snug text-soft">{de.mirror.intro}</p>
        </div>
      </section>
      <div className="mt-3 grid grid-cols-2 gap-2 px-4">
        {FIGURES.map((figure) => {
          const status = figureStatus(snap.shadowWorks, figure.key)
          return (
            <button key={figure.key} type="button" className="card relative min-h-[6.5rem] p-3 text-left" onClick={() => void openLatest(figure.key)}>
              <span className={`absolute top-2.5 right-2.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold ${status === 'complete' ? 'bg-[color-mix(in_srgb,var(--good)_16%,var(--surface))] text-good' : status === 'active' ? 'bg-past-soft text-past' : 'bg-paper-deep text-mute'}`}>
                {status === 'complete' ? de.mirror.complete : status === 'active' ? de.mirror.active : de.mirror.open}
              </span>
              <h3 className="mt-4 text-sm font-semibold">{figure.title}</h3>
              <p className="mt-1 text-[11.5px] leading-snug text-mute">{figure.prompt}</p>
            </button>
          )
        })}
      </div>
      <button type="button" className="mx-4 mt-3 flex w-[calc(100%-2rem)] items-center gap-3 rounded-[18px] border-[1.5px] border-dashed border-line-strong bg-surface p-3 text-left" onClick={() => void openLatest(null)}>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-past-soft text-past"><PlusIcon /></span>
        <span>
          <span className="block text-sm font-semibold">{de.mirror.own}</span>
          <span className="block text-xs text-mute">{de.mirror.ownHint}</span>
        </span>
      </button>
      {snap.shadowWorks.length > 0 && (
        <section className="mx-4 mt-4">
          <h2 className="text-sm font-semibold">{de.mirror.works}</h2>
          <ul className="mt-2 space-y-2">
            {snap.shadowWorks.map((work) => (
              <li key={work.id}>
                <button type="button" className="card flex w-full items-center justify-between px-3 py-3 text-left" onClick={() => navigate(pathFor(work))}>
                  <span>
                    <span className="block text-sm font-semibold">{work.lovingName || de.shadow.ownStart}</span>
                    <span className="text-xs text-mute">{labelFor(work)}{work.sample ? ` · ${de.example}` : ''}</span>
                  </span>
                  <span className="text-xs text-past">{work.status === 'complete' ? de.mirror.complete : `${de.shadow.question} ${work.currentQuestion}`}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {snap.shadowWorks.length === 0 && <p className="mx-5 mt-4 text-sm text-mute">{de.mirror.none}</p>}
      <p className="mx-5 mt-4 text-xs leading-relaxed text-mute">{de.mirror.lockNote}</p>
      <p className="mx-5 mt-2 text-xs text-mute">{de.mirror.pace}</p>
    </div>
  )
}

function pathFor(work: ShadowWork) {
  if (work.status === 'complete') return `/spiegel/arbeit/${work.id}/steckbrief`
  if (!work.groundedIn && work.currentQuestion <= 1 && !work.lovingName && !work.originStory) return `/spiegel/arbeit/${work.id}/intro`
  return `/spiegel/arbeit/${work.id}/frage`
}

function labelFor(work: ShadowWork) {
  if (!work.figureKey) return de.shadow.ownStart
  return FIGURES.find((figure) => figure.key === work.figureKey)?.title ?? de.shadow.ownStart
}
