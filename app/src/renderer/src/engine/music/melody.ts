import type { FilmNote } from '@shared/progress'
import type { MelodyProfile } from '@/content/styles/types'
import { pick, rng } from '../random'
import { measure, type TuneMetrics, tuneScore } from './metrics'
import type { Motif } from './motif'
import type { ChordEvent, SectionKind } from './score'
import { isChordTone, pitchOf, type ScaleName } from './theory'

/** A note while the tune is being built: a scale step, and where it falls in the section in beats. */
interface N {
  step: number
  start: number
  dur: number
  /** Notes that are part of the hook are never changed by decoration. */
  hook?: boolean
}

const BEATS = 4
const CANDIDATES = 48
/** Rhythms for the last bar of a phrase: a long note to land on. */
const CLOSE: readonly (readonly number[])[] = [[4], [2, 2]]
const OPEN: readonly (readonly number[])[] = [
  [2, 2],
  [3, 1],
  [2, 1, 1],
]

export interface TuneInput {
  motif: Motif
  /** The harmony of the section, in beats from its start. */
  chords: ChordEvent[]
  tonic: number
  scale: ScaleName
  kind: SectionKind
  cadence: 'open' | 'close'
  rand: () => number
  profile: MelodyProfile
  bars: number
  /** The scale step the section before ended on, so the tune carries on from there. */
  from?: number
}

export interface Tune {
  notes: FilmNote[]
  /** The step the tune ends on. */
  last: number
  score: number
  metrics: TuneMetrics
}

const chordAt = (chords: ChordEvent[], t: number) =>
  (chords.find((c) => c.start <= t + 1e-9 && c.start + c.dur > t + 1e-9) ?? chords.at(-1)) as ChordEvent

/** The step nearest `near` (within a few steps) that is a note of the chord sounding at `t`; ties go downward, to settle. */
function toneNear(c: TuneInput, near: number, t: number): number {
  const e = chordAt(c.chords, t)
  for (const d of [0, -1, 1, -2, 2, -3, 3])
    if (isChordTone(pitchOf(near + d, c.tonic, c.scale), e.chord, e.tonic)) return near + d
  return near
}

/** The hook placed in a bar starting on `step`, optionally turned upside down. */
function hookAt(m: Motif, bar: number, step: number, invert = false): N[] {
  return m.hook.map((h) => ({
    step: step + (invert ? -h.step : h.step),
    start: bar * BEATS + h.start,
    dur: h.dur,
    hook: true,
  }))
}

/**
 * The hook with its ending changed and its beginning kept, so it is still recognisably the hook: the last two notes become
 * one long note, or the last note is held longer at the cost of the one before.
 */
function hookVariant(rand: () => number, m: Motif, bar: number, step: number): N[] {
  const notes = hookAt(m, bar, step)
  if (notes.length >= 4 && rand() < 0.5) {
    const [a, b] = [notes.at(-2) as N, notes.at(-1) as N]
    return [...notes.slice(0, -2), { ...a, dur: a.dur + b.dur }]
  }
  const [a, b] = [notes.at(-2) as N, notes.at(-1) as N]
  if (a.dur > 0.5 && notes.length >= 3) {
    const shift = Math.min(0.5, a.dur - 0.5)
    return [
      ...notes.slice(0, -2),
      { ...a, dur: a.dur - shift },
      { ...b, start: b.start - shift, dur: b.dur + shift },
    ]
  }
  return notes
}

/** The first `k` notes of the hook said again and again across a bar, each time a step `climb` higher: a quickening. */
function fragmentBar(m: Motif, bar: number, step: number, k: number, climb: number): N[] {
  const cell = m.hook.slice(0, k)
  const len = cell.reduce((s, h) => s + h.dur, 0)
  const out: N[] = []
  for (let r = 0; r * len < BEATS - 1e-9; r++)
    for (const h of cell) {
      const start = r * len + h.start
      if (start + h.dur <= BEATS + 1e-9)
        out.push({ step: step + h.step + r * climb, start: bar * BEATS + start, dur: h.dur })
    }
  return out
}

/** A bar of stepwise notes from `from` towards `to`, never the same note twice. */
function runBar(rand: () => number, bar: number, fromStep: number, to: number): N[] {
  // A run that goes nowhere only wiggles: it must travel at least two steps.
  const from = Math.abs(fromStep - to) < 2 ? to + (fromStep >= to ? 2 : -2) : fromStep
  const durs = pick(rand, [
    [1, 1, 1, 1],
    [1, 0.5, 0.5, 1, 1],
    [0.5, 0.5, 0.5, 0.5, 1, 1],
  ] as const)
  let at = 0
  const out: N[] = []
  for (const [i, dur] of durs.entries()) {
    let step = Math.round(from + ((to - from) * i) / (durs.length - 1))
    const prev = out.at(-1)
    if (prev && step === prev.step) step += to >= from ? 1 : -1
    out.push({ step, start: bar * BEATS + at, dur })
    at += dur
  }
  return out
}

/** The last bar of a phrase: a long note to land on, approached by step. */
function cadenceBar(
  rand: () => number,
  bar: number,
  land: number,
  kind: 'open' | 'close',
  fromAbove: boolean,
): N[] {
  const durs = pick(rand, kind === 'close' ? CLOSE : OPEN)
  let at = 0
  const out: N[] = []
  for (const [i, dur] of durs.entries()) {
    const back = durs.length - 1 - i
    out.push({ step: land + (fromAbove ? back : -back), start: bar * BEATS + at, dur })
    at += dur
  }
  return out
}

/** Splits a long note into the note and a neighbour: the decoration that makes a return different from the statement. */
function embellish(rand: () => number, notes: N[], chance: number): N[] {
  const out: N[] = []
  for (const [i, n] of notes.entries()) {
    if (!n.hook && i < notes.length - 1 && n.dur >= 1.5 && rand() < chance) {
      out.push({ ...n, dur: n.dur - 0.5 }, { step: n.step - 1, start: n.start + n.dur - 0.5, dur: 0.5 })
    } else out.push(n)
  }
  return out
}

/** Moves each strong or long note to the nearest chord tone (at most two steps), so the tune sits on the harmony. */
function fitToChords(c: TuneInput, notes: N[]): N[] {
  const out: N[] = []
  for (const n of notes) {
    const e = chordAt(c.chords, n.start)
    const needs = n.start % 2 === 0 || n.dur >= 1.5
    if (!needs || isChordTone(pitchOf(n.step, c.tonic, c.scale), e.chord, e.tonic)) {
      out.push(n)
      continue
    }
    const prev = out.at(-1)
    const lean = prev && prev.step > n.step ? 1 : -1
    let step = n.step
    for (const d of [lean, -lean, 2 * lean, -2 * lean]) {
      if (isChordTone(pitchOf(n.step + d, c.tonic, c.scale), e.chord, e.tonic)) {
        step = n.step + d
        break
      }
    }
    out.push({ ...n, step })
  }
  return out
}

/** One whole tune, the choices made from `rand`: the form follows what kind of section it is. */
function build(c: TuneInput, rand: () => number): N[] {
  const { motif: m } = c
  const near = c.from === undefined ? 3 : Math.max(1, Math.min(5, c.from))
  const s0 = c.from === undefined ? pick(rand, [2, 3, 4]) : pick(rand, [near - 1, near, near, near + 1])
  const lastBar = c.bars - 1
  const end = chordAt(c.chords, lastBar * BEATS + 2)
  const landNear = c.cadence === 'close' ? pick(rand, [0, 0, 2, -3]) : pick(rand, [1, 2, 4])
  const land = toneNear({ ...c, chords: [end] }, landNear, end.start)
  const midLand = toneNear(c, s0 + pick(rand, [0, 1, 2]), 3 * BEATS + 2)
  let bars: N[][]

  if (c.bars === 4) {
    const peak = s0 + pick(rand, [1, 2])
    bars =
      c.kind === 'development'
        ? [
            hookAt(m, 0, s0),
            fragmentBar(m, 1, s0 + 1, Math.min(3, m.hook.length), 1),
            fragmentBar(m, 2, s0 + 2, Math.min(2, m.hook.length), 1),
            cadenceBar(rand, lastBar, land, c.cadence, true),
          ]
        : [
            hookAt(m, 0, s0),
            hookVariant(rand, m, 1, s0 + pick(rand, [-1, 1, 2])),
            hookAt(m, 2, peak),
            cadenceBar(rand, lastBar, land, c.cadence, true),
          ]
  } else if (c.kind === 'development') {
    const peak = s0 + pick(rand, [2, 3])
    bars = [
      hookAt(m, 0, s0),
      hookAt(m, 1, s0 + 1),
      fragmentBar(m, 2, s0 + 2, Math.min(3, m.hook.length), 1),
      fragmentBar(m, 3, s0 + 3, Math.min(2, m.hook.length), 1),
      hookAt(m, 4, peak),
      fragmentBar(m, 5, peak - 1, Math.min(3, m.hook.length), -1),
      runBar(rand, 6, peak - 2, land + 2),
      cadenceBar(rand, lastBar, land, c.cadence, true),
    ]
  } else {
    const returning = c.kind === 'return'
    const peak = s0 + pick(rand, returning ? [2, 3] : [1, 2])
    const hookSpan = Math.max(...m.hook.map((h) => h.step)) - Math.min(...m.hook.map((h) => h.step))
    bars = [
      hookAt(m, 0, s0),
      hookAt(m, 1, s0 + pick(rand, [-1, -2, 1])),
      hookVariant(rand, m, 2, s0 + pick(rand, [1, 2])),
      cadenceBar(rand, 3, midLand, 'open', true),
      hookAt(m, 4, s0, hookSpan <= 4 && rand() < 0.25),
      hookAt(m, 5, peak),
      runBar(rand, 6, peak - 1, land + 2),
      cadenceBar(rand, lastBar, land, c.cadence, true),
    ]
  }
  let notes = bars.flat()
  if (c.kind === 'return') notes = embellish(rand, notes, 0.5)
  return fitToChords(c, notes)
}

/** The notes of a built tune, with the shape of loudness a phrase has: a swell towards the middle and an accent on the high point. */
function toFilm(c: TuneInput, built: N[]): FilmNote[] {
  const pitches = built.map((n) => pitchOf(n.step, c.tonic, c.scale))
  const high = Math.max(...pitches)
  return built.map((n, i) => {
    const strong = n.start % 2 === 0
    const swell = Math.sin((Math.PI * n.start) / (c.bars * BEATS)) * 10
    const final = i === built.length - 1
    const peak = pitches[i] === high
    return {
      midi: pitches[i] as number,
      start: n.start,
      dur: final ? n.dur : Math.max(0.25, n.dur * 0.95),
      velocity: Math.round(
        Math.min(112, Math.max(40, 74 + (strong ? 6 : 0) + swell - (final ? 6 : 0) + (peak ? 6 : 0))),
      ),
    }
  })
}

/**
 * Writes the tune for one section. Many tunes are built, each by different choices within the same form (where it starts,
 * how far each answer climbs, where the peak is), measured, and the best is kept. The hook is the same in every one.
 */
export function writeTune(c: TuneInput): Tune {
  const seeds = Array.from({ length: CANDIDATES }, () => Math.floor(c.rand() * 2 ** 31))
  let best: Tune | undefined
  for (const seed of seeds) {
    const built = build(c, rng(seed))
    const notes = toFilm(c, built)
    const metrics = measure(notes, c.chords, c.bars, c.motif.rhythm)
    let score = tuneScore(metrics, c.profile, c.bars)
    // A tune that leaps more than an octave, or does not end on the harmony, is not a candidate at all.
    const tune = [...notes].sort((a, b) => a.start - b.start)
    if (tune.some((n, i) => i > 0 && Math.abs(n.midi - (tune[i - 1] as FilmNote).midi) > 12)) score -= 50
    const final = tune.at(-1) as FilmNote
    const e = chordAt(c.chords, final.start)
    if (!isChordTone(final.midi, e.chord, e.tonic)) score -= 50
    if (!best || score > best.score) best = { notes, last: (built.at(-1) as N).step, score, metrics }
  }
  return best as Tune
}
