import type { FilmNote } from '@shared/progress'
import { pick } from '../random'
import { BAR_RHYTHMS, CADENCE_RHYTHMS, CONTOURS } from './fantasy'
import { type Chord, chordPcs, type ModeName, pitchOf } from './harmony'

/**
 * The film's theme, as a recipe rather than as notes: its outline, its rhythm and where the answer sits. Every reel
 * writes the tune from the same recipe over its own chords, so the audience hears one theme throughout the film.
 */
export interface Motif {
  contour: keyof typeof CONTOURS
  /** The height of the outline, in scale steps. */
  amp: number
  rhythmA: readonly number[]
  rhythmB: readonly number[]
  /** How far the answer sits above the first statement, in scale steps. */
  shift: number
  /** Where the tune starts, in scale steps above the tonic (7 is an octave). */
  base: number
  openCadence: readonly number[]
  closeCadence: readonly number[]
}

export function makeMotif(rand: () => number): Motif {
  const rhythmA = pick(
    rand,
    BAR_RHYTHMS.filter((r) => r.length <= 3),
  )
  let rhythmB = pick(rand, BAR_RHYTHMS)
  for (let tries = 0; rhythmB === rhythmA && tries < 6; tries++) rhythmB = pick(rand, BAR_RHYTHMS)
  return {
    contour: pick(rand, Object.keys(CONTOURS)),
    amp: pick(rand, [5, 6, 6, 7]),
    rhythmA,
    rhythmB,
    shift: pick(rand, [1, 1, 2, -1]),
    base: pick(rand, [2, 3, 4]),
    openCadence: pick(rand, CADENCE_RHYTHMS.open),
    closeCadence: pick(rand, CADENCE_RHYTHMS.close),
  }
}

interface Slot {
  /** Beat within the phrase. */
  at: number
  dur: number
  bar: number
}

const LOW = 1
const HIGH = 16

/** The step of the scale nearest to `step` (within two) that is a note of the chord. */
function snap(step: number, chord: Chord, tonic: number, mode: ModeName, avoid?: number): number {
  const pcs = chordPcs(chord).map((p) => (p + tonic) % 12)
  for (const offset of [0, 1, -1, 2, -2, 3, -3]) {
    const candidate = step + offset
    if (candidate === avoid) continue
    const midi = pitchOf(candidate, tonic, mode)
    if (pcs.includes(((midi % 12) + 12) % 12)) return candidate
  }
  return step
}

interface PhraseOptions {
  /** The tune's four bars of chords. */
  chords: Chord[]
  tonic: number
  mode: ModeName
  motif: Motif
  /** The start of the first bar's outline, in scale steps. */
  base: number
  /** Added to the base for the second two bars (the answer). */
  shift: number
  cadence: readonly number[]
  /** Bars after the first two use this rhythm instead of the first bar's. */
  rhythms?: (readonly number[])[]
  /** The last two notes of the phrase before, so a phrase does not begin by repeating them. */
  lead?: [number | undefined, number | undefined]
}

/** Four bars of tune (or two, with two rhythms): a two-bar motif, its answer, and a long note to land on. */
function phrase(o: PhraseOptions): { step: number; at: number; dur: number; bar: number }[] {
  const rhythms = o.rhythms ?? [o.motif.rhythmA, o.motif.rhythmB, o.motif.rhythmA, o.cadence]
  const slots: Slot[] = []
  for (let bar = 0; bar < rhythms.length; bar++) {
    let at = bar * 4
    for (const dur of rhythms[bar] as readonly number[]) {
      slots.push({ at, dur, bar })
      at += dur
    }
  }
  const outline = CONTOURS[o.motif.contour] as (t: number) => number
  const out: { step: number; at: number; dur: number; bar: number }[] = []
  let [prev, before] = o.lead ?? [undefined, undefined]
  for (const [i, s] of slots.entries()) {
    const unit = s.at < 8 ? 0 : 1
    const t = (s.at % 8) / 8
    let step = o.base + unit * o.shift + Math.round(o.motif.amp * outline(t))
    const chord = o.chords[s.bar] as Chord
    const strong = s.at % 2 === 0
    const last = i === slots.length - 1
    if (strong || last || (prev !== undefined && Math.abs(step - prev) > 2))
      step = snap(step, chord, o.tonic, o.mode)
    if (prev !== undefined) {
      // Keep it singable: no leap wider than a sixth, and never the same note three times.
      if (Math.abs(step - prev) > 5) step = snap(prev + Math.sign(step - prev) * 3, chord, o.tonic, o.mode)
      if (step === prev && before === prev)
        step = snap(prev + (step > 6 ? -1 : 1), chord, o.tonic, o.mode, prev)
    }
    step = Math.min(HIGH, Math.max(LOW, step))
    out.push({ step, at: s.at, dur: s.dur, bar: s.bar })
    before = prev
    prev = step
  }
  return out
}

export type SectionKind = 'statement' | 'development' | 'return'

/**
 * Eight bars of tune over eight chords. A statement is the motif and its answer; a development carries the motif up
 * the scale a step at a time in four two-bar units; a return is the statement again, to come home.
 */
export function composeSection(
  motif: Motif,
  chords: Chord[],
  tonic: number,
  mode: ModeName,
  kind: SectionKind,
  cadence: 'open' | 'close',
): FilmNote[] {
  const ending = cadence === 'open' ? motif.openCadence : motif.closeCadence
  // Each part is placed at a start beat; a statement is two four-bar phrases, a development four two-bar units.
  let trail: [number | undefined, number | undefined] = [undefined, undefined]
  const next = (notes: ReturnType<typeof phrase>) => {
    trail = [notes.at(-1)?.step, notes.at(-2)?.step]
    return notes
  }
  const parts: { at: number; notes: ReturnType<typeof phrase> }[] =
    kind === 'development'
      ? [0, 1, 2, 3].map((u) => ({
          at: u * 8,
          notes: next(
            phrase({
              lead: trail,
              chords: chords.slice(u * 2, u * 2 + 2),
              tonic,
              mode,
              motif,
              base: motif.base - 1 + u,
              shift: 0,
              cadence: ending,
              rhythms: [motif.rhythmA, u === 3 ? ending : motif.rhythmB],
            }),
          ),
        }))
      : [
          {
            at: 0,
            notes: next(
              phrase({
                chords: chords.slice(0, 4),
                tonic,
                mode,
                motif,
                base: motif.base,
                shift: motif.shift,
                cadence: motif.openCadence,
              }),
            ),
          },
          {
            at: 16,
            notes: next(
              phrase({
                lead: trail,
                chords: chords.slice(4),
                tonic,
                mode,
                motif,
                base: motif.base + motif.shift,
                shift: -motif.shift,
                cadence: ending,
              }),
            ),
          },
        ]
  const notes: FilmNote[] = []
  for (const part of parts) {
    const length = part.notes.at(-1)
    for (const n of part.notes) {
      const strong = n.at % 2 === 0
      const swell = Math.sin((Math.PI * n.at) / 16) * 10
      const finalNote = n === length
      notes.push({
        midi: pitchOf(n.step, tonic, mode),
        start: part.at + n.at,
        dur: finalNote ? n.dur : Math.max(0.25, n.dur * 0.95),
        velocity: Math.round(
          Math.min(112, Math.max(40, 74 + (strong ? 6 : 0) + swell - (finalNote ? 6 : 0))),
        ),
      })
    }
  }
  return notes
}
