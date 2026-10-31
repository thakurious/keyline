import { describe, expect, it } from 'vitest'
import { isBlack, keyLayout, noteName } from './music'

describe('noteName', () => {
  it('names middle C by DAW convention', () => {
    expect(noteName(60, 3)).toBe('C3')
    expect(noteName(60, 4)).toBe('C4')
    expect(noteName(60, 5)).toBe('C5')
  })

  it('uses sharps for black keys', () => {
    expect(noteName(61, 4)).toBe('C♯4')
    expect(noteName(70, 4)).toBe('A♯4')
  })

  it('handles the bottom of the MIDI range', () => {
    expect(noteName(0, 4)).toBe('C-1')
    expect(noteName(21, 4)).toBe('A0')
  })
})

describe('keyLayout', () => {
  it('lays out a 25-key keyboard as 15 white and 10 black keys', () => {
    const keys = keyLayout(48, 72)
    expect(keys).toHaveLength(25)
    expect(keys.filter((k) => !k.black)).toHaveLength(15)
    expect(keys.filter((k) => k.black)).toHaveLength(10)
  })

  it('fills the full width with white keys', () => {
    const whites = keyLayout(48, 72).filter((k) => !k.black)
    const last = whites.at(-1)
    expect(whites[0]?.left).toBe(0)
    expect(last && last.left + last.width).toBeCloseTo(100)
  })

  it('places each black key between its white neighbours', () => {
    const keys = keyLayout(60, 72)
    for (const key of keys.filter((k) => k.black)) {
      const below = keys.find((k) => k.midi === key.midi - 1)
      const above = keys.find((k) => k.midi === key.midi + 1)
      expect(key.left).toBeGreaterThan(below?.left ?? 0)
      expect(key.left + key.width).toBeLessThan((above?.left ?? 0) + (above?.width ?? 0))
    }
  })

  it('widens a black end key to the nearest white key', () => {
    const keys = keyLayout(61, 70)
    expect(keys[0]?.midi).toBe(60)
    expect(keys.at(-1)?.midi).toBe(71)
    expect(isBlack(keys[0]?.midi ?? 0)).toBe(false)
  })
})
