import type { FilmNote } from '@shared/progress'
import type { MelodyProfile } from '@/content/styles/types'
import type { ChordEvent } from './score'
import { isChordTone } from './theory'

export interface TuneMetrics {
  /** The share of notes on strong beats (one and three) that belong to the chord. */
  chordTone: number
  /** The share of moves that are steps of two semitones or less. */
  stepShare: number
  /** Lowest to highest note, in semitones. */
  range: number
  /** How evenly the twelve pitch classes are used, in bits: low means a settled key, high a wandering one. */
  entropy: number
  /** Bars that carry the hook's rhythm. */
  hookBars: number
  /** Notes a bar. */
  density: number
  /** How many different note lengths. */
  durKinds: number
  /** Where the highest note falls, as a share of the tune, and how many times that pitch is sounded. */
  climaxAt: number
  climaxCount: number
  /** Leaps (over a third) not answered by a step back. */
  unrecovered: number
  /** The same pitch four times running. */
  repeats: number
}

const chordAt = (chords: ChordEvent[], t: number) =>
  (chords.find((c) => c.start <= t + 1e-9 && c.start + c.dur > t + 1e-9) ?? chords.at(-1)) as ChordEvent

/** Plain numbers about a tune, for ranking candidates and for tests. */
export function measure(
  notes: FilmNote[],
  chords: ChordEvent[],
  bars: number,
  hookRhythm?: string,
): TuneMetrics {
  const tune = [...notes].sort((a, b) => a.start - b.start)
  const strong = tune.filter((n) => n.start % 2 === 0)
  const tones = strong.filter((n) => {
    const e = chordAt(chords, n.start)
    return isChordTone(n.midi, e.chord, e.tonic)
  })
  const moves = tune.slice(1).map((n, i) => n.midi - (tune[i] as FilmNote).midi)
  const steps = moves.filter((m) => m !== 0 && Math.abs(m) <= 2).length
  const nonzero = moves.filter((m) => m !== 0).length
  const counts = new Array<number>(12).fill(0)
  for (const n of tune) counts[((n.midi % 12) + 12) % 12] = (counts[((n.midi % 12) + 12) % 12] as number) + 1
  const entropy = counts.reduce((h, c) => (c ? h - (c / tune.length) * Math.log2(c / tune.length) : h), 0)
  const high = Math.max(...tune.map((n) => n.midi))
  const peak = tune.find((n) => n.midi === high) as FilmNote
  const total = bars * 4
  let unrecovered = 0
  for (let i = 1; i < moves.length; i++) {
    const m = moves[i - 1] as number
    const next = moves[i] as number
    // A leap is answered by a step the other way (or at least not by another leap, or a run on in the same direction).
    if (Math.abs(m) > 4 && (Math.abs(next) > 4 || (Math.sign(next) === Math.sign(m) && Math.abs(next) > 2)))
      unrecovered++
  }
  let repeats = 0
  for (let i = 3; i < tune.length; i++)
    if (
      tune[i]?.midi === tune[i - 1]?.midi &&
      tune[i]?.midi === tune[i - 2]?.midi &&
      tune[i]?.midi === tune[i - 3]?.midi
    )
      repeats++
  let hookBars = 0
  if (hookRhythm)
    for (let b = 0; b < bars; b++) {
      const here = tune
        .filter((n) => Math.floor(n.start / 4 + 1e-9) === b)
        .map((n) => Math.round(n.dur * 2) / 2)
      if (here.join(',') === hookRhythm) hookBars++
    }
  return {
    chordTone: strong.length ? tones.length / strong.length : 1,
    stepShare: nonzero ? steps / nonzero : 1,
    range: high - Math.min(...tune.map((n) => n.midi)),
    entropy,
    hookBars,
    density: tune.length / bars,
    durKinds: new Set(tune.map((n) => Math.round(n.dur * 4) / 4)).size,
    climaxAt: peak.start / total,
    climaxCount: tune.filter((n) => n.midi === high).length,
    unrecovered,
    repeats,
  }
}

/** 1 inside the band, falling to 0 as it moves `slack` outside it. */
const band = (x: number, [lo, hi]: [number, number], slack: number) =>
  x < lo ? Math.max(0, 1 - (lo - x) / slack) : x > hi ? Math.max(0, 1 - (x - hi) / slack) : 1

/**
 * How well a tune meets what the style asks of a melody: a settled key, mostly steps with some leaps, a narrow range, the
 * hook coming back, a climax placed late and sounded once, nothing left hanging. A rank for choosing among candidates; only
 * ears can say whether a tune is memorable.
 */
export function tuneScore(m: TuneMetrics, profile: MelodyProfile, bars = 8): number {
  return (
    2.5 * band(m.chordTone, [0.9, 1], 0.2) +
    2.5 * band(m.stepShare, profile.stepShare, 0.25) +
    3 * band(m.range, profile.range, 5) +
    1 * band(m.entropy, [2.1, 3.0], 0.7) +
    3 * band(m.hookBars, [(3 * bars) / 8, (5 * bars) / 8], (2 * bars) / 8) +
    1.5 * band(m.density, [2.5, 5.5], 1.5) +
    1 * band(m.durKinds, [3, 5], 1.5) +
    3 * band(m.climaxAt, [0.5, 0.9], 0.3) +
    1.5 * (m.climaxCount <= 2 ? 1 : 0.4) -
    3 * m.unrecovered -
    4 * m.repeats
  )
}
