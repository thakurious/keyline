import { describe, expect, it } from 'vitest'
import { readSmf, writeSmf } from '@/midi/smf'
import { generate } from '../generators'
import { spellIn } from '../generators/passage'
import { parseKey } from '../theory/key'
import {
  defaultHand,
  detectKey,
  fitText,
  type MidiPiece,
  partPasses,
  pieceFromSmf,
  pieceProgress,
  progressionSession,
  sectionSession,
  splitSections,
} from './piece'
import { parseProgressionText } from './progressionText'

const KEYS_25: [number, number] = [48, 72]
const KEYS_49: [number, number] = [36, 84]
const q = 480

/** A small orchestral sketch in D minor: a melody, string chords, and a bass line far below. */
function sketch(bars = 8): Uint8Array {
  const melody = [62, 65, 69, 67, 65, 64, 62, 61]
  const chords = [
    [50, 53, 57],
    [46, 50, 53],
    [53, 57, 60],
    [49, 52, 57],
  ]
  const bass = [26, 22, 29, 21]
  return writeSmf({
    ppq: q,
    bpm: 84,
    tracks: [
      {
        name: 'Melody',
        program: 40,
        notes: Array.from({ length: bars * 4 }, (_, i) => ({
          midi: melody[i % melody.length] ?? 62,
          velocity: 80,
          tick: i * q,
          ticks: q,
        })),
      },
      {
        name: 'Strings',
        program: 48,
        notes: Array.from({ length: bars }, (_, b) =>
          (chords[b % 4] ?? []).map((midi) => ({ midi, velocity: 64, tick: b * 4 * q, ticks: 4 * q })),
        ).flat(),
      },
      {
        name: 'Bass',
        program: 43,
        notes: Array.from({ length: bars }, (_, b) => ({
          midi: bass[b % 4] ?? 26,
          velocity: 70,
          tick: b * 4 * q,
          ticks: 4 * q,
        })),
      },
    ],
  })
}

describe('importing a MIDI file', () => {
  const piece = pieceFromSmf(readSmf(sketch()), 'dawn_theme_sketch.mid')

  it('reads parts, tempo, metre, length and key', () => {
    expect(piece.parts.map((p) => p.name)).toEqual(['Melody', 'Strings', 'Bass'])
    expect(piece.parts[1]?.detail).toBe('Strings ensemble · three-note chords')
    expect(piece.parts[0]?.detail).toBe('Strings · single line')
    expect(piece).toMatchObject({ bpm: 84, beatsPerBar: 4, meter: [4, 4], bars: 8, key: 'Dm' })
  })

  it('chooses a hand for each part from where it sits', () => {
    expect(piece.chosen.map((c) => c.hand)).toEqual(['right', 'left', 'left'])
  })

  it('repeats are named as repeats', () => {
    const long = pieceFromSmf(readSmf(sketch(16)), 'long.mid')
    expect(long.sections.map((s) => s.name)).toEqual(['Bars 1–8', 'Bars 9–16, a repeat of bars 1–8'])
  })

  it('makes busy music into shorter sections', () => {
    const busy: MidiPiece = {
      ...piece,
      bars: 8,
      parts: [
        {
          ...(piece.parts[0] as MidiPiece['parts'][number]),
          notes: Array.from({ length: 8 * 16 }, (_, i) => ({ midi: 60 + (i % 7), start: i / 4, dur: 0.25 })),
        },
      ],
      chosen: [{ part: piece.parts[0]?.id ?? '', hand: 'right' }],
    }
    expect(splitSections(busy).map((s) => s.end - s.start)).toEqual([2, 2, 2, 2])
  })

  it('splits a wide part into passes on 25 keys, but not on 49', () => {
    const wide = {
      ...(piece.parts[0] as MidiPiece['parts'][number]),
      notes: [40, 52, 64, 76].map((midi, i) => ({ midi, start: i, dur: 1 })),
      low: 40,
      high: 76,
    }
    const small = partPasses(wide, 'right', KEYS_25)
    expect(small.length).toBeGreaterThan(1)
    expect(small.map((p) => p.title)).toEqual(['Melody, lower notes', 'Melody, upper notes'])
    expect(partPasses(wide, 'right', KEYS_49)).toHaveLength(1)
    expect(fitText(wide, 'right', KEYS_25).text).toBe('Played in two passes')
  })

  it('splits a two-handed part at middle C', () => {
    const piano = {
      ...(piece.parts[1] as MidiPiece['parts'][number]),
      name: 'Piano',
      notes: [
        { midi: 36, start: 0, dur: 4 },
        { midi: 43, start: 0, dur: 4 },
        { midi: 64, start: 0, dur: 1 },
        { midi: 67, start: 0, dur: 1 },
        { midi: 72, start: 1, dur: 1 },
      ],
      low: 36,
      high: 72,
      maxChord: 4,
    }
    expect(defaultHand(piano)).toBe('split')
    expect(partPasses(piano, 'split', KEYS_49).map((p) => [p.title, p.hand])).toEqual([
      ['Piano, left hand', 'left'],
      ['Piano, right hand', 'right'],
    ])
  })

  it('plays a section as passes that each fit the keyboard, with the rest as ghosts', () => {
    const session = sectionSession(piece, 'm1', 0, KEYS_25)
    expect(session.piece).toEqual({ id: 'm1', unit: 's0' })
    expect(session.returnTo).toBe('/music')
    expect(session.items.length).toBe(3)
    for (const [i, item] of session.items.entries()) {
      const ex = generate(item.spec, { range: KEYS_25, seed: i })
      expect(ex.adaptations, ex.title).toEqual([])
      for (const t of ex.targets)
        for (const n of t.notes) {
          expect(n.midi).toBeGreaterThanOrEqual(KEYS_25[0])
          expect(n.midi).toBeLessThanOrEqual(KEYS_25[1])
        }
      expect(ex.ghosts?.length).toBeGreaterThan(0)
      for (const g of ex.ghosts ?? []) expect(g.midi).toBeGreaterThanOrEqual(KEYS_25[0])
    }
    // The strings' three-note chords are steps of three notes struck together.
    const strings = generate(session.items[1]?.spec ?? { kind: 'findNotes' }, { range: KEYS_25, seed: 1 })
    expect(strings.targets[0]?.notes).toHaveLength(3)
    expect(strings.targets[0]?.notes.map((n) => n.label)).toEqual(['D', 'F', 'A'])
  })

  it('spells notes the way the key does, including the raised notes of minor', () => {
    expect([61, 70, 59, 63].map((m) => spellIn(m, parseKey('Dm')))).toEqual(['C♯', 'B♭', 'B', 'E♭'])
    expect([66, 70].map((m) => spellIn(m, parseKey('F')))).toEqual(['G♭', 'B♭'])
    expect(spellIn(66, parseKey('G'))).toBe('F♯')
  })

  it('counts a piece as learned section by section', () => {
    expect(pieceProgress({ s0: 0.95, s1: 0.7 }, 4)).toBe(0.25)
  })
})

describe('finding the key', () => {
  it('hears C major and A minor from the notes', () => {
    const scale = (notes: number[]) =>
      notes.map((midi, i) => ({ midi, start: i, dur: midi % 12 === (notes[0] ?? 0) % 12 ? 4 : 1 }))
    expect(detectKey(scale([60, 62, 64, 65, 67, 69, 71, 72, 67, 64, 60]))).toBe('C')
    expect(detectKey(scale([57, 59, 60, 62, 64, 65, 68, 69, 64, 60, 57]))).toBe('Am')
  })
})

describe('typing a progression', () => {
  it('reads numerals in a key', () => {
    const p = parseProgressionText('i ♭VI ♭III ♭VII in D minor')
    if (!p.ok) throw new Error(p.error)
    expect(p.key).toBe('Dm')
    expect(p.keyGuessed).toBe(false)
    expect(p.chords.map((c) => c.symbol)).toEqual(['Dm', 'B♭', 'F', 'C'])
    expect(p.chords.map((c) => c.step)).toEqual(['i', 'bVI', 'bIII', 'bVII'])
    expect(p.name).toBe('i – ♭VI – ♭III – ♭VII in D minor')
  })

  it('reads chord names and finds the key', () => {
    const p = parseProgressionText('Dm B♭ F C')
    if (!p.ok) throw new Error(p.error)
    expect(p.key).toBe('Dm')
    expect(p.keyGuessed).toBe(true)
    expect(p.chords.map((c) => c.numeral)).toEqual(['i', '♭VI', '♭III', '♭VII'])
    // Played from numerals, so it counts towards the same skill as the course's epic loop.
    expect(p.chords.map((c) => c.step)).toEqual(['i', 'bVI', 'bIII', 'bVII'])
  })

  it('accepts dashes, ASCII flats, short key names and sevenths', () => {
    const p = parseProgressionText('ii7-V7-Imaj7 in Bb')
    if (!p.ok) throw new Error(p.error)
    expect(p.chords.map((c) => c.symbol)).toEqual(['Cm7', 'F7', 'B♭maj7'])
    const q2 = parseProgressionText('C - G - Am - F in C major')
    expect(q2.ok && q2.chords.map((c) => c.numeral)).toEqual(['I', 'V', 'vi', 'IV'])
  })

  it('keeps slash chords as chord names', () => {
    const p = parseProgressionText('C G/B Am F')
    if (!p.ok) throw new Error(p.error)
    expect(p.key).toBe('C')
    expect(p.chords[1]).toMatchObject({ symbol: 'G/B', step: 'G/B' })
  })

  it('explains what it cannot read, in words', () => {
    const noKey = parseProgressionText('i iv V')
    expect(noKey.ok).toBe(false)
    expect(!noKey.ok && noKey.error).toMatch(/in D minor/)
    const bad = parseProgressionText('Dm Xq F')
    expect(!bad.ok && bad.error).toMatch(/couldn’t read “Xq”/)
    const badKey = parseProgressionText('I IV V in Z major')
    expect(!badKey.ok && badKey.error).toMatch(/key “Z major”/)
  })

  it('plays a progression piece through the progression generator', () => {
    const p = parseProgressionText('Dm B♭ F C')
    if (!p.ok) throw new Error(p.error)
    const session = progressionSession(
      { kind: 'progression', name: p.name, key: p.key, steps: p.chords.map((c) => c.step), bpm: 80 },
      'm2',
    )
    const ex = generate(session.items[0]?.spec ?? { kind: 'findNotes' }, { range: KEYS_25, seed: 1 })
    expect(ex.targets).toHaveLength(8)
    expect(ex.skills).toContain('progression.i-bVI-bIII-bVII@Dm')
    const slash = parseProgressionText('C G/B Am F')
    if (!slash.ok) throw new Error(slash.error)
    const ex2 = generate(
      progressionSession(
        { kind: 'progression', name: '', key: slash.key, steps: slash.chords.map((c) => c.step), bpm: 80 },
        undefined,
      ).items[0]?.spec ?? { kind: 'findNotes' },
      { range: KEYS_25, seed: 1 },
    )
    // G/B has B in the bass, below the G major chord.
    const gOverB = ex2.targets[1]?.notes.map((n) => n.midi % 12)
    expect(gOverB?.[0]).toBe(11)
    expect(ex2.targets[1]?.chord?.symbol).toBe('G/B')
  })
})
