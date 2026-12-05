export function moveId(ids: string[], id: string, direction: -1 | 1): string[] | null {
  const index = ids.indexOf(id)
  const nextIndex = index + direction
  if (index < 0 || nextIndex < 0 || nextIndex >= ids.length) return null
  const next = ids.slice()
  const [item] = next.splice(index, 1)
  next.splice(nextIndex, 0, item!)
  return next
}
