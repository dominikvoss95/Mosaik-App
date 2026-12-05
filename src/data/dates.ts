export function nowIso(date = new Date()): string {
  return date.toISOString()
}

export function localDate(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y || 1970, (m || 1) - 1, d || 1)
}

/** ISO-Wochenkennzeichen, z. B. 2026-W49, aus einem lokalen Datum YYYY-MM-DD. */
export function isoWeekKey(dateIso: string): string {
  const date = parseLocalDate(dateIso)
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = utc.getUTCDay() || 7
  utc.setUTCDate(utc.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7)
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

export function formatLongDate(date = new Date()): string {
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}

export function daysSince(iso: string | null, now = new Date()): number | null {
  if (!iso) return null
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return null
  return Math.floor((now.getTime() - then) / 86_400_000)
}

export function backupAge(iso: string | null, now = new Date()): { label: string; stale: boolean } {
  const days = daysSince(iso, now)
  if (days === null) return { label: 'noch keins', stale: true }
  if (days <= 0) return { label: 'heute', stale: false }
  if (days === 1) return { label: 'gestern', stale: false }
  return { label: `vor ${days} Tagen`, stale: days >= 7 }
}
