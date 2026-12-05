import { de } from '@/content/de'
import { HelpCard, HelpLine, NavBar, useTitle } from '@/components/ui'

export function Hilfe() {
  useTitle(de.help.title)
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <NavBar backTo="/mehr" backLabel={de.more.title} title={de.help.title} />
      <div className="scroll-area min-h-0 flex-1 overflow-y-auto pb-8">
        <p className="mx-5 mt-2 text-sm leading-relaxed text-soft">{de.help.body}</p>
        <HelpCard />
        <p className="mx-5 mt-4 text-sm leading-relaxed text-soft">{de.help.inApp}</p>
        <div className="mt-4"><HelpLine /></div>
      </div>
    </div>
  )
}

export function Datenschutz() {
  useTitle(de.legal.title)
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <NavBar backTo="/mehr" backLabel={de.more.title} title={de.legal.title} />
      <article className="scroll-area min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-10">
        <h2 className="display text-2xl">{de.legal.privacyTitle}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-soft">
          {de.legal.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <h2 className="display mt-6 text-2xl">{de.legal.therapyTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-soft">{de.notTherapy}</p>
        <h2 className="display mt-6 text-2xl">{de.legal.imprintTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-soft">{de.legal.imprintBody}</p>
      </article>
    </div>
  )
}
