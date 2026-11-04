import type { FilmNote } from '@shared/progress'
import { capabilityOf } from '@/content/instruments/capabilities'
import type { PartTemplate, Scene } from '@/content/styles/types'
import type { ChordEvent } from './score'
import { bassAbove, type Chord, chordPcs, voiceLead } from './theory'

/** What a figure is given: the harmony of one section, in beats from the section's start, and how full it should be. */
export interface FigureCtx {
  chords: ChordEvent[]
  bars: number
  beatsPerBar: number
  /** 0 to 1, from the section plan. */
  energy: number
  template: PartTemplate
  scene: Scene
  /** The last section of the piece, for figures that leave a gap at the very end. */
  last: boolean
}

/** A figure writes one part's notes for one section, as beats from the section's start. */
export type Figure = (c: FigureCtx) => FilmNote[]

const clampV = (v: number) => Math.max(30, Math.min(120, Math.round(v)))
/** Louder as the section fills out. */
const dyn = (base: number, energy: number) => clampV(base * (0.8 + 0.3 * energy))

/** The chord sounding at the start of a bar. */
function chordAt(chords: ChordEvent[], t: number): ChordEvent {
  return (chords.find((c) => c.start <= t + 1e-9 && c.start + c.dur > t + 1e-9) ?? chords[0]) as ChordEvent
}

/** The lowest note of the chord's root at or above `floor`. */
const rootAbove = (chord: Chord, tonic: number, floor: number) =>
  floor + ((((tonic + chord.root - floor) % 12) + 12) % 12)

/** The lowest note the instrument can play, never below the figure's own wish. */
const floorFor = (instrument: string, wish: number) =>
  Math.max(wish, capabilityOf(instrument)?.range[0] ?? wish)

/** One bass note for each chord, held for its length. */
function bassEvents(c: FigureCtx, velocity: number): FilmNote[] {
  const from = (c.template.fromBar ?? 0) * c.beatsPerBar
  return c.chords
    .filter((e) => e.start + e.dur > from)
    .map((e) => ({
      midi: bassAbove(e.chord, e.tonic, 36),
      start: Math.max(e.start, from),
      dur: (e.start + e.dur - Math.max(e.start, from)) * 0.99,
      velocity: dyn(velocity, c.energy),
    }))
}

/** Runs `write` once for each bar from the bar the part enters. */
function eachBar(c: FigureCtx, write: (bar: number, t: number, ev: ChordEvent) => FilmNote[]): FilmNote[] {
  const out: FilmNote[] = []
  for (let bar = c.template.fromBar ?? 0; bar < c.bars; bar++) {
    const t = bar * c.beatsPerBar
    out.push(...write(bar, t, chordAt(c.chords, t)))
  }
  return out
}

export const FIGURES: Record<string, Figure> = {
  /** Held chords, voice-led so each moves as little as it can; a fuller section voices them with four notes. */
  pad: (c) => {
    const [low, high] = c.template.register ?? [52, 72]
    const voiced = voiceLead(
      c.chords.map((e) => e.chord),
      c.chords[0]?.tonic ?? 0,
      low,
      high,
      { voices: c.energy >= 0.7 ? 4 : 3 },
    )
    return voiced.flatMap((notes, i) => {
      const e = c.chords[i] as ChordEvent
      return notes.map((midi) => ({
        midi,
        start: e.start,
        dur: e.dur * 0.99,
        velocity: dyn(c.template.velocity ?? 44, c.energy),
      }))
    })
  },
  'bass-pedal': (c) => bassEvents(c, 62),
  'bass-root': (c) => bassEvents(c, 62),
  'bass-root-fifth': (c) =>
    eachBar(c, (_b, t, e) => {
      const r = bassAbove(e.chord, e.tonic, 36)
      const next = chordAt(c.chords, t + 2)
      // A chord that changes mid-bar gets its own root on the third beat; otherwise the fifth.
      const second = next === e ? r + 7 : bassAbove(next.chord, next.tonic, 36)
      return [
        { midi: r, start: t, dur: 2, velocity: dyn(70, c.energy) },
        { midi: second, start: t + 2, dur: 1.9, velocity: dyn(58, c.energy) },
      ]
    }),
  'bass-pulse': (c) =>
    eachBar(c, (_b, t, _e) =>
      [0, 1, 2, 3].map((b) => {
        const e = chordAt(c.chords, t + b)
        return {
          midi: bassAbove(e.chord, e.tonic, 36),
          start: t + b,
          dur: 0.9,
          velocity: dyn(b % 2 ? 56 : 72, c.energy),
        }
      }),
    ),
  /** Eight eighth notes up and back down the chord, two octaves of it. */
  'harp-arpeggio': (c) =>
    eachBar(c, (_b, t) =>
      [0, 1, 2, 3, 4, 3, 2, 1].map((i, k) => {
        const e = chordAt(c.chords, t + k * 0.5)
        const r = rootAbove(e.chord, e.tonic, 48)
        const pcs = chordPcs(e.chord)
        const third = r + (((((pcs[1] as number) - e.chord.root) % 12) + 12) % 12)
        const fifth = r + (((((pcs[2] as number) - e.chord.root) % 12) + 12) % 12)
        const tones = [r, third, fifth, r + 12, third + 12, fifth + 12]
        return {
          midi: tones[i] as number,
          start: t + k * 0.5,
          dur: 1.4,
          velocity: dyn(k === 0 ? 62 : 50, c.energy),
        }
      }),
    ),
  /** High glassy notes on the off bars. */
  sparkle: (c) =>
    eachBar(c, (bar, t, e) => {
      if (bar % 2 === 0) return []
      const base = rootAbove(e.chord, e.tonic, 84)
      const third = e.chord.triad === 'maj' || e.chord.triad === 'aug' ? 4 : 3
      return [
        { midi: base, start: t + 1, dur: 1.5, velocity: dyn(46, c.energy) },
        { midi: base + third, start: t + 2.5, dur: 1.5, velocity: dyn(42, c.energy) },
      ]
    }),
  /** A held root and fifth, as horns hold them. */
  'fifths-held': (c) =>
    eachBar(c, (_b, t, e) => {
      const r = rootAbove(e.chord, e.tonic, floorFor(c.template.instrument, 43))
      return [
        { midi: r, start: t, dur: c.beatsPerBar * 0.99, velocity: dyn(60, c.energy) },
        { midi: r + 7, start: t, dur: c.beatsPerBar * 0.99, velocity: dyn(54, c.energy) },
      ]
    }),
  /** Root and fifth, root and fifth: a driving eight to the bar. */
  'ostinato-eighths': (c) =>
    eachBar(c, (_b, t) =>
      Array.from({ length: 8 }, (_, k) => {
        const e = chordAt(c.chords, t + k * 0.5)
        const r = rootAbove(e.chord, e.tonic, 48)
        return {
          midi: k % 2 ? r + 7 : r,
          start: t + k * 0.5,
          dur: 0.4,
          velocity: dyn(k % 4 === 0 ? 76 : 62, c.energy),
        }
      }),
    ),
  /** Root and fifth struck on the first beat of every other bar. */
  'brass-stabs': (c) =>
    eachBar(c, (bar, t, e) => {
      if (bar % 2) return []
      const r = rootAbove(e.chord, e.tonic, floorFor(c.template.instrument, 38))
      return [
        { midi: r, start: t, dur: 1.5, velocity: dyn(88, c.energy) },
        { midi: r + 7, start: t, dur: 1.5, velocity: dyn(80, c.energy) },
      ]
    }),
  /** The root on beats one and three, leaving the last bar of the piece to ring. */
  timpani: (c) =>
    eachBar(c, (bar, t, e) => {
      const r = rootAbove(e.chord, e.tonic, floorFor(c.template.instrument, 38))
      const out: FilmNote[] = [{ midi: r, start: t, dur: 1.5, velocity: dyn(96, c.energy) }]
      if (!(c.last && bar === c.bars - 1))
        out.push({ midi: r, start: t + 2, dur: 1, velocity: dyn(64, c.energy) })
      return out
    }),
}
