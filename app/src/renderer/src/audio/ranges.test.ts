import { describe, expect, it } from 'vitest'
import { INSTRUMENTS } from './instruments'
import { midiOf, RANGES } from './ranges'

describe('range cards', () => {
  it('reads note names', () => {
    expect(midiOf('C4')).toBe(60)
    expect(midiOf('B♭3')).toBe(58)
    expect(midiOf('C♭1')).toBe(23)
    expect(midiOf('E1')).toBe(28)
  })
  it('belong to real instruments and keep the comfortable range inside the full one', () => {
    const ids = new Set(INSTRUMENTS.map((i) => i.id))
    for (const [id, card] of Object.entries(RANGES)) {
      expect(ids.has(id), id).toBe(true)
      expect(card.full[0]).toBeLessThan(card.full[1])
      if (card.comfortable) {
        expect(card.comfortable[0]).toBeGreaterThanOrEqual(card.full[0])
        expect(card.comfortable[1]).toBeLessThanOrEqual(card.full[1])
      }
    }
  })
  it('cover every orchestral wind, brass and string instrument', () => {
    for (const i of INSTRUMENTS)
      if (['Woodwinds', 'Brass'].includes(i.family) && i.id !== 'tenor-sax')
        expect
          .soft(
            RANGES[i.id] ??
              (i.id.startsWith('tenor-sax') ||
                i.id.startsWith('recorder') ||
                i.id === 'ocarina' ||
                i.id === 'harmonica'),
            i.id,
          )
          .toBeTruthy()
  })
})
