import type { Exercise, Target } from '../exercise'
import {
  emptyResult,
  type Feedback,
  type Grader,
  type GraderOptions,
  matches,
  type Played,
  type TargetResult,
} from './types'

/**
 * Wait mode: nothing moves until the player gets it right.
 *
 * - A target is complete when every one of its notes is held at the same moment. Notes still held from the
 *   previous chord count, because keeping common notes down is exactly what voice leading teaches.
 * - Pressing a key that isn't in the current target is a wrong note.
 * - In dynamics exercises a note outside the velocity band doesn't count; the player plays it again.
 * - In legato exercises, letting go of the previous note before the next starts is flagged as detached.
 */
export class WaitGrader implements Grader {
  readonly results: TargetResult[]
  current = 0
  private held = new Map<number, number>() // played note -> time pressed
  private startedAt?: number
  /**
   * Semitones between where the player's keyboard is shifted and where the exercise is written. It changes while
   * an exercise runs, as the octave buttons are pressed (the shift is inferred from the notes played).
   */
  octaveOffset: number

  constructor(
    readonly exercise: Exercise,
    options: GraderOptions = {},
  ) {
    this.results = exercise.targets.map(() => emptyResult())
    this.octaveOffset = options.octaveOffset ?? 0
  }

  get finished(): boolean {
    return this.current >= this.exercise.targets.length
  }

  private target(): Target | undefined {
    return this.exercise.targets[this.current]
  }

  private result(): TargetResult {
    return this.results[this.current] as TargetResult
  }

  private covered(target: Target): boolean {
    const heldNotes = [...this.held.keys()]
    return target.notes.every((tn) =>
      heldNotes.some((h) => matches(h, tn, this.exercise.strictness, this.octaveOffset)),
    )
  }

  /** Whether a note belongs to the step being played, at the current octave offset. */
  inCurrentStep(note: number): boolean {
    const target = this.target()
    return Boolean(target?.notes.some((tn) => matches(note, tn, this.exercise.strictness, this.octaveOffset)))
  }

  noteOn(played: Played): Feedback[] {
    const target = this.target()
    if (!target) return []
    this.startedAt ??= played.time
    const { strictness } = this.exercise
    const result = this.result()
    const hit = target.notes.find((tn) => matches(played.note, tn, strictness, this.octaveOffset))

    if (!hit) {
      result.wrongNotes++
      result.firstTry = false
      this.held.set(played.note, played.time)
      return [{ kind: 'wrong', target: this.current, note: played.note }]
    }

    if (strictness.velocity && target.velocity) {
      const [lo, hi] = target.velocity
      if (played.velocity < lo || played.velocity > hi) {
        result.velocityMisses++
        result.firstTry = false
        return [
          {
            kind: 'velocity',
            target: this.current,
            note: played.note,
            velocity: played.velocity,
            want: played.velocity < lo ? 'harder' : 'softer',
          },
        ]
      }
    }

    const feedback: Feedback[] = []
    if (strictness.legato && this.current > 0) {
      const previous = this.exercise.targets[this.current - 1]
      const stillHeld = previous?.notes.some((tn) =>
        [...this.held.keys()].some((h) => matches(h, tn, strictness, this.octaveOffset)),
      )
      if (!stillHeld) {
        result.legatoBreaks++
        feedback.push({ kind: 'detached', target: this.current })
      }
    }

    this.held.set(played.note, played.time)
    feedback.push({
      kind: 'correct',
      target: this.current,
      note: played.note,
      grade: result.firstTry ? 'perfect' : 'good',
    })

    if (this.covered(target)) {
      result.hits = target.notes.length
      const previousDone = this.lastCompletedAt ?? this.startedAt
      result.responseMs = played.time - previousDone
      this.lastCompletedAt = played.time
      feedback.push({ kind: 'complete', target: this.current })
      this.current++
      if (this.finished) feedback.push({ kind: 'finished' })
    }
    return feedback
  }

  private lastCompletedAt?: number

  noteOff(played: Played): Feedback[] {
    this.held.delete(played.note)
    return []
  }
}
