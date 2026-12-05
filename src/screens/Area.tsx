import { Link, Navigate, useParams } from 'react-router-dom'
import { de } from '@/content/de'
import { blockProgress } from '@/data/progress'
import { useApp } from '@/state/AppState'
import { ChevronRight, EyeIcon, FlagIcon, HeartIcon, QuoteIcon } from '@/components/Icons'
import { Collage } from '@/components/Collage'
import { NavBar, Pill, useTitle } from '@/components/ui'

const blocks = [
  { key: 'glaubenssatz', title: de.blocks.belief, icon: QuoteIcon, field: 'belief' as const },
  { key: 'vision', title: de.blocks.vision, icon: EyeIcon, field: 'vision' as const },
  { key: 'warum', title: de.blocks.purpose, icon: HeartIcon, field: 'purpose' as const },
  { key: 'strategie', title: de.blocks.strategy, icon: FlagIcon, field: 'strategy' as const },
]

export function Area() {
  const { key } = useParams()
  const { snap } = useApp()
  const category = snap.categories.find((item) => item.key === key)
  useTitle(category?.title ?? de.nav.mosaik)
  if (!category) return <Navigate to="/mosaik" replace />
  const progress = blockProgress(category.id, snap)
  const images = snap.images.filter((image) => image.categoryId === category.id)
  const beliefs = snap.beliefs.filter((item) => item.categoryId === category.id)
  const vision = snap.visions.find((item) => item.categoryId === category.id)
  const purpose = snap.purposes.find((item) => item.categoryId === category.id)
  const actions = snap.actions.filter((item) => item.categoryId === category.id && item.text.trim())
  const belief = beliefs.find((item) => item.oldText.trim() || item.newText.trim())

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <NavBar backTo="/mosaik" backLabel={de.nav.mosaik} />
      <div className="scroll-area min-h-0 flex-1 overflow-y-auto pb-8">
        <div className="hero-frame relative mx-4 h-40 overflow-hidden rounded-[20px]" style={{ background: category.accent }}>
          <Collage images={images} />
          {images.length === 0 && (
            <div className="absolute inset-0" style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${category.accent} 60%, white), ${category.accent})` }} />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/70" />
          <div className="absolute inset-x-4 bottom-4 text-white">
            <p className="text-[11px] font-medium tracking-[0.08em] uppercase opacity-80">{de.area.kicker}</p>
            <h2 className="display mt-0.5 text-2xl" data-testid="area-title">{category.title}</h2>
            <p className="mt-1 text-[13px] font-medium">{progress.done} {de.area.progress}</p>
          </div>
        </div>
        {category.isOverview && <p className="mx-5 mt-3 text-sm text-soft">{de.area.overviewNote}</p>}
        <p className="mx-5 mt-3 text-sm text-soft">{category.prompt}</p>
        <div className="mt-2 flex flex-col gap-2 px-4">
          {blocks.map((block) => {
            const done = progress[block.field]
            const Icon = block.icon
            return (
              <Link key={block.key} to={`/mosaik/${category.key}/${block.key}`} className="card block px-3 py-2.5" style={{ ['--accent' as string]: category.accent }}>
                <span className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg text-[var(--accent)]" style={{ background: `color-mix(in srgb, ${category.accent} 16%, var(--surface))` }}>
                    <Icon />
                  </span>
                  <span className="flex-1 text-sm font-semibold">{block.title}</span>
                  <Pill done={done}>{done ? de.blocks.filled : de.blocks.open}</Pill>
                  <ChevronRight />
                </span>
                <span className="mt-1 block pl-9">
                  {block.field === 'belief' && belief && (
                    <span className="block space-y-1 text-[13px] text-soft">
                      {belief.oldText.trim() && <span className="block"><em className="block text-[10px] font-semibold tracking-wide text-mute not-italic uppercase">{de.blocks.hindering}</em>»{belief.oldText}«</span>}
                      {belief.newText.trim() && <span className="block text-ink"><em className="block text-[10px] font-semibold tracking-wide text-mute not-italic uppercase">{de.blocks.strengthening}</em>»{belief.newText}«</span>}
                    </span>
                  )}
                  {block.field === 'belief' && !belief && <span className="text-[13.5px] text-mute italic">{de.area.emptyBelief}</span>}
                  {block.field === 'vision' && (vision?.text.trim() ? <span className="line-clamp-2 text-[13.5px] text-soft">{vision.text}</span> : <span className="text-[13.5px] text-mute italic">{de.area.emptyVision}</span>)}
                  {block.field === 'purpose' && (purpose?.text.trim() ? <span className="line-clamp-2 text-[13.5px] text-soft">{purpose.text}</span> : <span className="text-[13.5px] text-mute italic">{de.area.emptyPurpose}</span>)}
                  {block.field === 'strategy' && (actions.length > 0 ? (
                    <span className="block space-y-1">
                      {actions.slice(0, 3).map((action) => (
                        <span key={action.id} className="flex items-start gap-2 text-[13px]">
                          <span className={`mt-0.5 h-4 w-4 shrink-0 rounded-[5px] border ${action.done && action.cadence === 'once' ? 'border-good bg-good' : 'border-line-strong'}`} />
                          <span className="flex-1">{action.text}</span>
                          <span className="text-[11px] text-mute">{de.cadence[action.cadence]}</span>
                        </span>
                      ))}
                    </span>
                  ) : <span className="text-[13.5px] text-mute italic">{de.area.emptyStrategy}</span>)}
                </span>
              </Link>
            )
          })}
        </div>
        <div className="mt-4 px-4">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold">{de.area.images}</h2>
            <Link to={`/mosaik/${category.key}/bilder`} className="text-sm font-medium text-brand">{images.length ? de.area.seeAll : de.area.addImages}</Link>
          </div>
          <div className="flex gap-2">
            {images.slice(0, 3).map((image) => (
              <Link key={image.id} to={`/mosaik/${category.key}/bilder`} className="relative h-16 w-16 overflow-hidden rounded-xl bg-paper-deep">
                <Collage images={[image]} />
              </Link>
            ))}
            {images.length > 3 && (
              <Link to={`/mosaik/${category.key}/bilder`} className="grid h-16 w-16 place-items-center rounded-xl bg-paper-deep text-sm text-mute">
                +{images.length - 3}
              </Link>
            )}
            {images.length === 0 && (
              <Link to={`/mosaik/${category.key}/bilder`} className="grid h-16 flex-1 place-items-center rounded-xl border border-dashed border-line-strong text-sm text-soft">
                {de.area.addImages}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
