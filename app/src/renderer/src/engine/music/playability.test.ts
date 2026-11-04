import type { FilmNote } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { INSTRUMENTS } from '@/audio/instruments'
import { CAPABILITIES } from '@/content/instruments/capabilities'
import { check, repair } from './playability'

const n = (midi: number, start: number, dur = 1, velocity = 70): FilmNote => ({ midi, start, dur, velocity })

describe('capabilities', () => {
  it('name only instruments the app can sound, with sensible ranges', () => {
    const ids = new Set(INSTRUMENTS.map((i) => i.id))
    for (const [id, cap] of Object.entries(CAPABILITIES)) {
      expect(ids.has(id), id).toBe(true)
      expect(cap.range[0], id).toBeLessThan(cap.range[1])
      expect(cap.voices, id).toBeGreaterThanOrEqual(1)
      expect(cap.roles.length, id).toBeGreaterThan(0)
      if (cap.comfortable) {
        expect(cap.comfortable[0], id).toBeGreaterThanOrEqual(cap.range[0])
        expect(cap.comfortable[1], id).toBeLessThanOrEqual(cap.range[1])
      }
    }
  })
})

describe('check', () => {
  it('finds a note outside the range', () => {
    expect(check([n(40, 0)], 'flute-vsco', 100).map((v) => v.kind)).toContain('range')
    expect(check([n(72, 0)], 'flute-vsco', 100)).toEqual([])
  })
  it('finds too many notes at once, and too wide a chord', () => {
    const chord = [60, 64, 67].map((m) => n(m, 0))
    expect(check(chord, 'piccolo', 100).map((v) => v.kind)).toContain('voices')
    expect(check(chord, 'string-orchestra', 100)).toEqual([])
    expect(check([n(60, 0), n(81, 0)], 'trumpet-vsco', 100).map((v) => v.kind)).toContain('span')
  })
  it('finds a line played faster than the instrument can', () => {
    const run = Array.from({ length: 24 }, (_, i) => n(60 + (i % 5), i * 0.25, 0.2))
    // 24 notes at 0.25 beat and 120 bpm is 8 notes a second.
    expect(check(run, 'tuba', 120).map((v) => v.kind)).toContain('rate')
    expect(check(run, 'harp-vsco', 120)).toEqual([])
  })
  it('finds a wind line with no room to breathe, but not a section that breathes in turn', () => {
    const line = Array.from({ length: 24 }, (_, i) => n(72, i * 2, 1.98))
    expect(check(line, 'flute-vsco', 120).map((v) => v.kind)).toContain('breath')
    const withRests = Array.from({ length: 24 }, (_, i) => n(72, i * 2, 1))
    expect(check(withRests, 'flute-vsco', 120).map((v) => v.kind)).not.toContain('breath')
  })
  it('reports an instrument it does not know', () => {
    expect(check([n(60, 0)], 'kazoo', 100)[0]?.kind).toBe('unknown')
  })
})

describe('repair', () => {
  it('moves out-of-range notes by an octave and keeps the pitch class', () => {
    const r = repair([n(40, 0), n(100, 1)], 'flute-vsco', 100)
    expect(r.notes.map((x) => x.midi % 12)).toEqual([4, 4])
    expect(check(r.notes, 'flute-vsco', 100)).toEqual([])
    expect(r.changes.length).toBe(2)
  })
  it('thins a chord to what can be played, keeping the outer notes', () => {
    const chord = [48, 55, 60, 64, 67, 72].map((m) => n(m, 0))
    const r = repair(chord, 'trombone', 100)
    expect(r.notes.length).toBeLessThanOrEqual(3)
    expect(r.notes.some((x) => x.midi === 48)).toBe(true)
    expect(check(r.notes, 'trombone', 100)).toEqual([])
  })
  it('thins a run that is too fast', () => {
    const run = Array.from({ length: 24 }, (_, i) => n(40 + (i % 5), i * 0.25, 0.2, 60 + (i % 7)))
    const r = repair(run, 'tuba', 120)
    expect(check(r.notes, 'tuba', 120)).toEqual([])
  })
  it('gives a long wind line a breath', () => {
    const line = Array.from({ length: 24 }, (_, i) => n(72, i * 2, 1.98))
    const r = repair(line, 'flute-vsco', 120)
    expect(check(r.notes, 'flute-vsco', 120)).toEqual([])
  })
  it('leaves a playable part untouched', () => {
    const part = [n(72, 0), n(74, 1), n(76, 2)]
    const r = repair(part, 'flute-vsco', 100)
    expect(r.changes).toEqual([])
    expect(r.notes).toEqual(part)
  })
})
