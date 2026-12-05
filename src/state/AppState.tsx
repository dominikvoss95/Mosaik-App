import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { de } from '@/content/de'
import type { AppSnapshot, ThemePref } from '@/data/types'
import { getRepository, type Repository } from '@/data/repository'
import { applyNativeChrome } from '@/lib/native'
import { applyTheme } from '@/lib/theme'

interface ConfirmState {
  title: string
  body: string
  confirmLabel: string
  danger?: boolean
  resolve: (value: boolean) => void
}

interface ToastState {
  message: string
  undo?: () => void
}

interface AppContextValue {
  repo: Repository
  snap: AppSnapshot
  booting: boolean
  bootError: string | null
  notify: (message: string, undo?: () => void) => void
  confirm: (options: Omit<ConfirmState, 'resolve'>) => Promise<boolean>
  refresh: () => Promise<AppSnapshot>
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const repo = useMemo(() => getRepository(), [])
  const [snap, setSnap] = useState<AppSnapshot | null>(null)
  const [booting, setBooting] = useState(true)
  const [bootError, setBootError] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)
  const [dialog, setDialog] = useState<ConfirmState | null>(null)

  useEffect(() => {
    let live = true
    const pull = () => {
      void repo.snapshot().then((next) => {
        if (live) setSnap(next)
      })
    }
    void repo
      .ready()
      .then(async () => {
        await repo.requestPersist()
        pull()
      })
      .catch(() => {
        if (live) setBootError(de.bootError)
      })
      .finally(() => {
        if (live) setBooting(false)
      })
    return () => {
      live = false
    }
  }, [repo])

  const refresh = useMemo(() => {
    return async () => {
      const next = await repo.snapshot()
      setSnap(next)
      return next
    }
  }, [repo])

  useEffect(() => repo.subscribe(() => void refresh()), [refresh, repo])

  useEffect(() => {
    if (!snap) return
    const resolved = applyTheme(snap.meta.theme)
    void applyNativeChrome(resolved)
    if (snap.meta.theme !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      const next = applyTheme('system')
      void applyNativeChrome(next)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [snap])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 5000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const value = useMemo<AppContextValue | null>(() => {
    if (!snap) return null
    return {
      repo,
      snap,
      booting,
      bootError,
      notify: (message, undo) => setToast({ message, undo }),
      confirm: (options) => new Promise((resolve) => setDialog({ ...options, resolve })),
      refresh,
    }
  }, [bootError, booting, refresh, repo, snap])

  if (bootError) {
    return (
      <div className="grid h-full place-items-center px-6 text-center">
        <div>
          <h1 className="display text-3xl">{de.appName}</h1>
          <p className="mt-3 text-soft">{bootError}</p>
          <button className="btn btn-primary mt-6" type="button" onClick={() => window.location.reload()}>
            {de.reload}
          </button>
        </div>
      </div>
    )
  }

  if (!value || booting) {
    return (
      <div className="grid h-full place-items-center px-6">
        <div>
          <p className="text-sm text-mute"> </p>
          <h1 className="display text-4xl">{de.appName}</h1>
          <p className="mt-2 text-soft">{de.boot}</p>
        </div>
      </div>
    )
  }

  return (
    <AppContext.Provider value={value}>
      {children}
      {toast && (
        <div className="pointer-events-none absolute inset-x-3 top-[max(0.5rem,env(safe-area-inset-top))] z-50" role="status" aria-live="polite">
          <div className="toast pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-3 text-sm shadow-lg">
            <span className="flex-1">{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                className="font-semibold"
                onClick={() => {
                  toast.undo?.()
                  setToast(null)
                }}
              >
                {de.undo}
              </button>
            )}
          </div>
        </div>
      )}
      {dialog && (
        <div className="absolute inset-0 z-50 grid place-items-end bg-black/45 p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]" role="presentation">
          <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="card w-full p-4">
            <h2 id="confirm-title" className="display text-2xl">{dialog.title}</h2>
            <p className="mt-2 text-sm text-soft">{dialog.body}</p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                className={`btn btn-block ${dialog.danger ? 'btn-primary' : 'btn-primary'}`}
                onClick={() => {
                  dialog.resolve(true)
                  setDialog(null)
                }}
              >
                {dialog.confirmLabel}
              </button>
              <button
                type="button"
                className="btn btn-quiet btn-block"
                onClick={() => {
                  dialog.resolve(false)
                  setDialog(null)
                }}
              >
                {de.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppContext.Provider>
  )
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('App-Kontext fehlt')
  return value
}

export function useThemePref(): ThemePref {
  return useApp().snap.meta.theme
}
