import { useEffect } from 'react'
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { Shell } from '@/components/Shell'
import { Area } from '@/screens/Area'
import { BackupPage } from '@/screens/BackupPage'
import { Bereiche } from '@/screens/Bereiche'
import { Editor } from '@/screens/Editor'
import { Exercise } from '@/screens/Exercise'
import { Gesamtbild } from '@/screens/Gesamtbild'
import { Heute } from '@/screens/Heute'
import { Hub } from '@/screens/Hub'
import { Datenschutz, Hilfe } from '@/screens/InfoPages'
import { Mehr } from '@/screens/Mehr'
import { Moodboard } from '@/screens/Moodboard'
import { Mosaik } from '@/screens/Mosaik'
import { Onboarding } from '@/screens/Onboarding'
import { ShadowFlow } from '@/screens/ShadowFlow'
import { Spiegel } from '@/screens/Spiegel'
import { AppStateProvider, useApp } from '@/state/AppState'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.querySelectorAll('.scroll-area').forEach((node) => {
      if (node instanceof HTMLElement) node.scrollTop = 0
    })
  }, [pathname])
  return null
}

function Gate() {
  const { snap } = useApp()
  const location = useLocation()
  if (!snap.meta.onboardingDone && location.pathname !== '/start') return <Navigate to="/start" replace />
  return <Outlet />
}

function AppRoutes() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Gate />}>
          <Route path="/start" element={<Onboarding />} />
          <Route element={<Shell />}>
            <Route path="/hub" element={<Hub />} />
            <Route path="/heute" element={<Heute />} />
            <Route path="/mosaik" element={<Mosaik />} />
            <Route path="/spiegel" element={<Spiegel />} />
            <Route path="/mehr" element={<Mehr />} />
          </Route>
          <Route path="/heute/uebung/:key" element={<Exercise />} />
          <Route path="/mosaik/:key" element={<Area />} />
          <Route path="/mosaik/:key/bilder" element={<Moodboard />} />
          <Route path="/mosaik/:key/:block" element={<Editor />} />
          <Route path="/gesamtbild" element={<Gesamtbild />} />
          <Route path="/spiegel/arbeit/:id/:step" element={<ShadowFlow />} />
          <Route path="/mehr/backup" element={<BackupPage />} />
          <Route path="/mehr/bereiche" element={<Bereiche />} />
          <Route path="/mehr/hilfe" element={<Hilfe />} />
          <Route path="/mehr/datenschutz" element={<Datenschutz />} />
          <Route path="/" element={<Navigate to="/hub" replace />} />
          <Route path="*" element={<Navigate to="/hub" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <div className="app-frame">
        <AppStateProvider>
          <AppRoutes />
        </AppStateProvider>
      </div>
    </ErrorBoundary>
  )
}
