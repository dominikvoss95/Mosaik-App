import { useState } from 'react'
import { de } from '@/content/de'
import { useApp } from '@/state/AppState'
import { NavBar, useTitle } from '@/components/ui'

export function Bereiche() {
  const { snap } = useApp()
  useTitle(de.areas.title)
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <NavBar backTo="/mehr" backLabel={de.more.title} title={de.areas.title} />
      <div className="scroll-area min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-8">
        <p className="text-sm text-soft">{de.areas.lead}</p>
        <ul className="mt-3 space-y-2">
          {snap.categories.map((category) => (
            <AreaRow key={category.id} id={category.id} title={category.title} hidden={category.hidden} accent={category.accent} />
          ))}
        </ul>
      </div>
    </div>
  )
}

function AreaRow({ id, title, hidden, accent }: { id: string; title: string; hidden: boolean; accent: string }) {
  const { repo } = useApp()
  const [name, setName] = useState(title)
  return (
    <li className="card flex items-center gap-3 p-3">
      <i className="h-3 w-3 shrink-0 rounded-full" style={{ background: accent }} />
      <label className="min-w-0 flex-1">
        <span className="sr-only">{de.areas.rename}</span>
        <input
          className="field py-2"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onBlur={() => {
            const trimmed = name.trim()
            if (trimmed && trimmed !== title) void repo.updateCategory(id, { title: trimmed })
            else setName(title)
          }}
        />
      </label>
      <button type="button" className="btn btn-ghost min-h-10 px-3 text-xs" aria-pressed={hidden} onClick={() => void repo.updateCategory(id, { hidden: !hidden })}>
        {hidden ? de.areas.hide : de.areas.show}
      </button>
    </li>
  )
}
