import { de } from '@/content/de'
import { blockProgress } from '@/data/progress'
import { useApp } from '@/state/AppState'
import { Collage } from '@/components/Collage'
import { NavBar, useTitle } from '@/components/ui'

export function Gesamtbild() {
  const { snap } = useApp()
  useTitle(de.book.title)
  const visible = snap.categories.filter((category) => !category.hidden && !category.isOverview)
  const overview = snap.categories.find((category) => category.isOverview && !category.hidden)
  const day = overview ? snap.visions.find((item) => item.categoryId === overview.id)?.text.trim() : ''

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <NavBar backTo="/mosaik" backLabel={de.nav.mosaik} title={de.book.title} />
      <article className="scroll-area min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-10">
        <h2 className="display text-3xl">{de.book.title}</h2>
        <p className="mt-2 text-sm text-soft">{de.book.lead}</p>
        <button type="button" className="btn btn-ghost no-print mt-4" onClick={() => window.print()}>{de.book.print}</button>
        <p className="no-print mt-2 text-xs text-mute">{de.book.printHint}</p>
        <section className="book-block mt-6">
          <h3 className="display text-2xl">{de.book.day}</h3>
          <p className="writing mt-2 whitespace-pre-wrap">{day || de.book.emptyDay}</p>
        </section>
        {visible.map((category) => {
          const vision = snap.visions.find((item) => item.categoryId === category.id)?.text.trim()
          const belief = snap.beliefs.find((item) => item.categoryId === category.id && item.newText.trim())
          const actions = snap.actions.filter((item) => item.categoryId === category.id && item.text.trim())
          const images = snap.images.filter((image) => image.categoryId === category.id)
          const done = blockProgress(category.id, snap).done
          return (
            <section key={category.id} className="book-block mt-6 border-t border-line pt-4">
              <div className="hero-frame relative mb-3 h-28 overflow-hidden rounded-2xl" style={{ background: category.accent }}>
                <Collage images={images} />
              </div>
              <h3 className="display text-2xl">{category.title}</h3>
              <p className="text-xs text-mute">{done} / 4</p>
              <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap text-soft">{vision || de.book.emptyVision}</p>
              {belief && <p className="mt-2 text-sm">»{belief.newText}«</p>}
              {actions.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm text-soft">
                  {actions.map((action) => (
                    <li key={action.id}>{action.text} · {de.cadence[action.cadence]}</li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </article>
    </div>
  )
}
