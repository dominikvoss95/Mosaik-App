import { useEffect, useRef } from 'react'

export function useAutosave(save: () => void | Promise<void>, deps: unknown[]) {
  const saveRef = useRef(save)
  const seen = useRef<string | null>(null)
  const dirty = useRef(false)

  useEffect(() => {
    saveRef.current = save
  })

  useEffect(() => {
    const key = JSON.stringify(deps)
    if (seen.current === null || seen.current === key) {
      seen.current = key
      return
    }
    seen.current = key
    dirty.current = true
    const timer = window.setTimeout(() => {
      dirty.current = false
      void saveRef.current()
    }, 400)
    return () => window.clearTimeout(timer)
    // Der Hook bekommt die Abhängigkeiten vom Aufrufer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    const flush = () => {
      if (!dirty.current) return
      dirty.current = false
      void saveRef.current()
    }
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [])
}
