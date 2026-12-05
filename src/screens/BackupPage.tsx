import { useState } from 'react'
import { de } from '@/content/de'
import { backupAge, daysSince, localDate } from '@/data/dates'
import { hasPersonalContent } from '@/data/progress'
import { downloadBytes } from '@/lib/download'
import { errorText } from '@/lib/errors'
import { useApp } from '@/state/AppState'
import { NavBar, useTitle } from '@/components/ui'

export function BackupPage() {
  const { snap, repo, notify, confirm } = useApp()
  useTitle(de.backup.title)
  const [includeShadow, setIncludeShadow] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const age = backupAge(snap.meta.lastBackupAt)
  const stale = hasPersonalContent(snap) && (snap.meta.lastBackupAt === null || (daysSince(snap.meta.lastBackupAt) ?? 0) >= 7)

  async function exportFile() {
    setBusy(true)
    setError(null)
    try {
      const bytes = await repo.exportBackup(includeShadow)
      downloadBytes(bytes, `lebensmosaik-${localDate()}.zip`)
      await repo.markBackup()
      notify(de.backup.exported)
    } catch (caught) {
      setError(errorText(caught))
    } finally {
      setBusy(false)
    }
  }

  async function onFile(file: File | undefined) {
    if (!file) return
    const yes = await confirm({ title: de.backup.importTitle, body: de.backup.importBody, confirmLabel: de.backup.importConfirm, danger: true })
    if (!yes) return
    setBusy(true)
    setError(null)
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      await repo.importBackup(bytes)
      notify(de.backup.imported)
    } catch (caught) {
      setError(errorText(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <NavBar backTo="/mehr" backLabel={de.more.title} title={de.backup.title} />
      <div className="scroll-area min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-8">
        <p className="text-sm leading-relaxed text-soft">{de.backup.lead}</p>
        <p className="mt-3 text-sm">
          {de.more.backup}: <strong>{age.label}</strong>
        </p>
        {stale && <p className="mt-2 text-sm text-soft">{snap.meta.lastBackupAt ? de.backup.stale : de.backup.never}</p>}
        <label className="mt-4 flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1" checked={!includeShadow} onChange={(event) => setIncludeShadow(!event.target.checked)} />
          <span>
            <span className="block font-semibold">{de.backup.sensitive}</span>
            <span className="text-mute">{de.backup.sensitiveHint}</span>
          </span>
        </label>
        <button type="button" className="btn btn-primary btn-block mt-4" data-testid="export-button" disabled={busy} onClick={() => void exportFile()}>
          {busy ? de.backup.exporting : de.backup.export}
        </button>
        <label className="btn btn-ghost btn-block mt-2">
          {de.backup.import}
          <input data-testid="import-input" className="sr-only" type="file" accept=".zip,application/zip" onChange={(event) => void onFile(event.target.files?.[0])} />
        </label>
        {error && <p className="mt-3 text-sm text-[#8a3d32]" role="alert">{error}</p>}
        <p className="mt-4 text-xs leading-relaxed text-mute">{de.backup.later}</p>
      </div>
    </div>
  )
}
