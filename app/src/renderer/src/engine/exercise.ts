import type { NoteRole } from '@/lib/music'
import type { KeyId } from './theory/key'

/** One note the player should play, with how to draw it. */
export interface TargetNote {
  midi: number
  role?: NoteRole
  /** Printed on the falling note and the key: a degree (R, 3, 5) or a note name. */
  label?: string
  finger?: number
}

/** One step of an exercise. Several notes in a target are played together (a chord). */
export interface Target {
  notes: TargetNote[]
  /** Position and length, in beats. */
  start: number
  dur: number
  /** Accepted velocity range, when the exercise grades dynamics. */
  velocity?: [number, number]
  chord?: { symbol: string; numeral?: string; name?: string }
  /** Short label for this step: "D minor, first inversion". */
  prompt?: string
}

export interface Strictness {
  /** `exact`: the right key in the right octave. `pitchClass`: the right note in any octave. */
  octave: 'exact' | 'pitchClass'
  /** Grade timing against the beat (tempo mode). */
  timing: boolean
  /** Grade velocity against each target's band. */
  velocity: boolean
  /** Each note must still be held when the next one starts. */
  legato: boolean
  /** Grade how long each note is held. */
  duration: boolean
}

export interface Exercise {
  /** Stable for a given spec and seed. */
  id: string
  generator: string
  /** Skill ids this exercise gives evidence for: concept[@key]. */
  skills: string[]
  keyId?: KeyId
  /** Short title: "D major scale, right hand". */
  title: string
  targets: Target[]
  strictness: Strictness
  tempo: number
  beatsPerBar: number
  hand?: 'right' | 'left'
  /** Ear exercises: notes are hidden until the attempt is over. */
  hidden?: boolean
  /**
   * Octave-button setting this exercise expects, relative to calibration. Non-zero only when register matters
   * and the passage doesn't fit the keyboard as it is.
   */
  octaveHint: number
  /** Plain-language notes about how the exercise was adapted to the player's keyboard. */
  adaptations: string[]
  /** Other parts of the music, drawn faintly in the lane and heard with "Hear it" (My music passes). */
  ghosts?: { midi: number; start: number; dur: number; role?: NoteRole }[]
  /** What plays along while the player plays, at its real pitch. Ghosts are sometimes moved to fit the keyboard. */
  accompaniment?: { midi: number; start: number; dur: number; velocity?: number; instrument?: string }[]
  /** Create exercises: the player plays freely to a brief, and this is what they are checked against. */
  create?: CreateBrief
}

/** What a Create exercise checks (docs/03 §8): key and chord fit, never taste. */
export interface CreateBrief {
  brief: 'improvise' | 'questionAnswer' | 'theme'
  /** Pitch classes that belong: the key's scale, or the pentatonic being practised. */
  scale: number[]
  /** "C major", "the A minor pentatonic", for the teacher's comments. */
  scaleName: string
  tonic: number
  tonicName: string
  /** The backing's chords, in beats, with their tones as pitch classes. */
  chords: { start: number; dur: number; tones: number[]; symbol: string; numeral: string }[]
  bars: number
}

export interface GenContext {
  /** Calibrated range at octave 0, as MIDI notes. */
  range: [number, number]
  seed: number
  /** Left-hand mode: scales and five-finger lines default to the left hand. */
  leftHand?: boolean
}

export const DEFAULT_CONTEXT: GenContext = { range: [48, 72], seed: 1 }

export const LENIENT: Strictness = {
  octave: 'pitchClass',
  timing: false,
  velocity: false,
  legato: false,
  duration: false,
}

/** Velocity bands for dynamics exercises. Wide on purpose: the skill is control, not precision to the unit. */
export const VELOCITY_BANDS = {
  soft: [20, 60] as [number, number],
  medium: [61, 95] as [number, number],
  loud: [96, 127] as [number, number],
}

export interface Fit {
  /** Semitones to move the passage (a multiple of 12). */
  shift: number
  /** False when the passage is wider than the keyboard. */
  fits: boolean
}

/**
 * Moves a passage by whole octaves so it sits inside the keyboard, as close to the middle as possible.
 * A passage wider than the keyboard can't fit; it is then centred and `fits` is false.
 */
export function fitToRange(midis: number[], range: [number, number]): Fit {
  if (!midis.length) return { shift: 0, fits: true }
  const lo = Math.min(...midis)
  const hi = Math.max(...midis)
  const [rLo, rHi] = range
  const centre = (rLo + rHi) / 2
  let best: { shift: number; score: number; fits: boolean } | undefined
  for (let k = -6; k <= 6; k++) {
    const s = k * 12
    const fits = lo + s >= rLo && hi + s <= rHi
    const score = (fits ? 0 : 1000) + Math.abs((lo + hi) / 2 + s - centre)
    if (!best || score < best.score) best = { shift: s, score, fits }
  }
  return { shift: best?.shift ?? 0, fits: best?.fits ?? false }
}

export function shiftTargets(targets: Target[], semitones: number): Target[] {
  return targets.map((t) => ({ ...t, notes: t.notes.map((n) => ({ ...n, midi: n.midi + semitones })) }))
}

export function allMidis(targets: Target[]): number[] {
  return targets.flatMap((t) => t.notes.map((n) => n.midi))
}

export function fitsRange(targets: Target[], range: [number, number]): boolean {
  return allMidis(targets).every((m) => m >= range[0] && m <= range[1])
}
