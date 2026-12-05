import { describe, expect, it } from 'vitest'

function channel(value: number) {
  const scaled = value / 255
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string) {
  const raw = hex.replace('#', '')
  const red = Number.parseInt(raw.slice(0, 2), 16)
  const green = Number.parseInt(raw.slice(2, 4), 16)
  const blue = Number.parseInt(raw.slice(4, 6), 16)
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
}

function contrast(a: string, b: string) {
  const left = luminance(a)
  const right = luminance(b)
  const [hi, lo] = left > right ? [left, right] : [right, left]
  return (hi + 0.05) / (lo + 0.05)
}

const pairs: [string, string, string][] = [
  ['Tinte auf Papier', '#2A241C', '#F3EEE6'],
  ['Lesetext auf Papier', '#4A433C', '#F3EEE6'],
  ['Nebeninfo auf Fläche', '#5C534C', '#FBF8F3'],
  ['Marke auf Papier', '#7C3F24', '#F3EEE6'],
  ['Helle Schrift auf Indigo', '#F8F3EC', '#3A4378'],
  ['Helle Schrift auf Salbei', '#FFFFFF', '#1E5A3C'],
  ['Helle Schrift auf Terrakotta', '#FFFFFF', '#7A3E24'],
  ['Dunkelmodus Tinte', '#F3EBE3', '#14110E'],
  ['Dunkelmodus Nebeninfo', '#B7AB9E', '#1E1A16'],
  ['Dunkelmodus Schaltfläche', '#1A120E', '#E0A27C'],
]

describe('Kontrast', () => {
  it('hält die wichtigen Paare bei mindestens 4.5:1', () => {
    for (const [label, foreground, background] of pairs) {
      expect(contrast(foreground, background), label).toBeGreaterThanOrEqual(4.5)
    }
  })
})
