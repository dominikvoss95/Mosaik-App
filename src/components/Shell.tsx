import { NavLink, Outlet } from 'react-router-dom'
import { de } from '@/content/de'
import { MirrorIcon, MoreIcon, MosaicIcon, SunIcon } from './Icons'

const tabs = [
  { to: '/heute', label: de.nav.heute, icon: SunIcon, tone: 't-now', testid: 'tab-heute' },
  { to: '/mosaik', label: de.nav.mosaik, icon: MosaicIcon, tone: 't-fut', testid: 'tab-mosaik' },
  { to: '/spiegel', label: de.nav.spiegel, icon: MirrorIcon, tone: 't-past', testid: 'tab-spiegel' },
  { to: '/mehr', label: de.nav.mehr, icon: MoreIcon, tone: 't-more', testid: 'tab-mehr' },
] as const

export function Shell() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="scroll-area min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Outlet />
      </div>
      <nav className="tabbar no-print" aria-label="Hauptnavigation">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            data-testid={tab.testid}
            className={({ isActive }) => `tab ${tab.tone} ${isActive ? 'active' : ''}`}
          >
            <tab.icon />
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
