import { Link } from 'react-router-dom'
import { de } from '@/content/de'
import { formatLongDate } from '@/data/dates'
import { overallProgress } from '@/data/progress'
import { useApp } from '@/state/AppState'
import { ArrowIcon } from '@/components/Icons'
import { Collage } from '@/components/Collage'
import { Eyebrow, SampleNote, useTitle, Wordmark } from '@/components/ui'

export function Hub() {
  const { snap } = useApp()
  useTitle(de.appName)
  const progress = overallProgress(snap.categories, snap)
  const covers = snap.categories
    .map((category) => snap.images.find((image) => image.categoryId === category.id && image.isCover) ?? snap.images.find((image) => image.categoryId === category.id))
    .filter((image) => !!image)
    .slice(0, 5)

  return (
    <div className="pt-[max(0.75rem,env(safe-area-inset-top))] pb-6">
      <header className="px-5">
        <Eyebrow>{formatLongDate()}</Eyebrow>
        <Wordmark>{de.appName}</Wordmark>
        <p className="mt-1.5 max-w-[22rem] text-sm leading-snug text-soft">{de.hub.sub}</p>
      </header>
      {snap.meta.sampleLoaded && <SampleNote />}
      <section className="mt-4 flex flex-col gap-2.5 px-4">
        <Link to="/spiegel" className="pcard past">
          <div className="relative z-10 flex min-h-[148px] w-[70%] flex-col p-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] uppercase">
              {de.hub.pastKicker}
              <span className="rounded-full bg-white/20 px-2 py-0.5 tracking-normal normal-case">{de.optional}</span>
            </div>
            <h2 className="display mt-2 text-[1.55rem] leading-none">{de.hub.pastTitle}</h2>
            <p className="mt-1.5 text-[13px] leading-snug opacity-90">{de.hub.pastQ}</p>
            <p className="mt-auto pt-3 text-[11.5px] font-medium">{de.hub.pastMeta}</p>
          </div>
          <span className="absolute right-3.5 bottom-3.5 grid h-8 w-8 place-items-center rounded-full bg-white/20"><ArrowIcon /></span>
        </Link>
        <Link to="/heute" className="pcard now">
          <div className="relative z-10 flex min-h-[148px] w-[72%] flex-col p-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] uppercase">
              {de.hub.nowKicker}
              <span className="rounded-full bg-white/55 px-2 py-0.5 tracking-normal normal-case">{de.goodStart}</span>
            </div>
            <h2 className="display mt-2 text-[1.55rem] leading-none">{de.hub.nowTitle}</h2>
            <p className="mt-1.5 text-[13px] leading-snug">{de.hub.nowQ}</p>
            <p className="mt-auto pt-3 text-[11.5px] font-medium">{de.hub.nowMeta}</p>
          </div>
          <span className="absolute right-3.5 bottom-3.5 grid h-8 w-8 place-items-center rounded-full bg-now text-[var(--on-now)]"><ArrowIcon /></span>
        </Link>
        <Link to="/mosaik" className="pcard fut">
          {covers.length > 0 && <Collage images={covers} />}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
          <div className="relative z-10 flex min-h-[148px] w-[72%] flex-col p-4">
            <p className="text-[11px] font-semibold tracking-[0.08em] uppercase">{de.hub.futKicker}</p>
            <h2 className="display mt-2 text-[1.55rem] leading-none">{de.hub.futTitle}</h2>
            <p className="mt-1.5 text-[13px] leading-snug">{de.hub.futQ}</p>
            <p className="mt-auto pt-3 text-[11.5px] font-medium">
              {progress.done} {de.mosaik.of} {progress.total} {de.mosaik.blocks}
            </p>
          </div>
          <span className="absolute right-3.5 bottom-3.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-white text-[#6b3b26]"><ArrowIcon /></span>
        </Link>
      </section>
      <p className="mx-6 mt-3 text-center text-[12.5px] leading-snug text-mute">
        <b className="font-semibold text-soft">{de.phasesOpen}</b>
      </p>
    </div>
  )
}
