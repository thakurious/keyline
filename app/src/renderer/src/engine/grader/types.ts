import type { Exercise, Strictness, TargetNote } from '../exercise'
import { mod12 } from '../theory/note'

/** A key press as the grader sees it. `time` is performance.now() based, in ms. */
export interface Played {
  note: number
  velocity: number
  time: number
}

export type Grade = 'perfect' | 'good' | 'early' | 'late' | 'soft' | 'hard' | 'miss' | 'wrong'

export type Feedback =
  | { kind: 'correct'; target: number; note: number; grade: Grade; offsetMs?: number }
  | { kind: 'wrong'; target: number; note: number }
  | { kind: 'velocity'; target: number; note: number; velocity: number; want: 'softer' | 'harder' }
  | { kind: 'detached'; target: number }
  | { kind: 'complete'; target: number }
  | { kind: 'missed'; target: number; note: number }
  | { kind: 'finished' }

export interface TargetResult {
  /** Target notes played correctly. */
  hits: number
  wrongNotes: number
  missed: number
  velocityMisses: number
  legatoBreaks: number
  /** No wrong notes or retries before it was completed. */
  firstTry: boolean
  /** Tempo mode: how early (−) or late (+) each hit was, in ms. */
  offsetsMs: number[]
  /** Wait mode: how long the player took to complete it, in ms. */
  responseMs?: number
  /** Tempo mode with duration grading: hits held for about the right length. */
  durationOk?: number
  durationChecked?: number
}

export function emptyResult(): TargetResult {
  return {
    hits: 0,
    wrongNotes: 0,
    missed: 0,
    velocityMisses: 0,
    legatoBreaks: 0,
    firstTry: true,
    offsetsMs: [],
  }
}

export interface GraderOptions {
  /**
   * Semitones the player's keyboard is currently shifted away from what the exercise expects, from the octave
   * buttons. Played notes are moved back by this much before comparing.
   */
  octaveOffset?: number
}

export function matches(
  played: number,
  target: TargetNote,
  strictness: Strictness,
  octaveOffset = 0,
): boolean {
  const n = played - octaveOffset
  return strictness.octave === 'exact' ? n === target.midi : mod12(n) === mod12(target.midi)
}

/** What a grader exposes, whichever mode it runs in. */
export interface Grader {
  readonly exercise: Exercise
  readonly results: TargetResult[]
  /** Index of the target being played (wait mode) or the earliest unresolved one (tempo mode). */
  readonly current: number
  readonly finished: boolean
  noteOn(played: Played): Feedback[]
  noteOff(played: Played): Feedback[]
}
