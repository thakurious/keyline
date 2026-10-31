import type { Exercise } from '../exercise'
import {
  emptyResult,
  type Feedback,
  type Grader,
  type GraderOptions,
  matches,
  type Played,
  type TargetResult,
} from './types'

export interface TempoOptions extends GraderOptions {
  /** performance.now() time of beat 0, in ms. */
  startTime: number
  /** How far from the beat a note may land and still be on time, in ms (e.g. 80). */
  windowMs: number
  /** The player's measured delay from the timing check, in ms. */
  inputOffsetMs?: number
}

interface Slot {
  target: number
  noteIndex: number
  expected: number
  matched: boolean
  missed: boolean
  pressedAt?: number
}

/**
 * Tempo mode: the music moves on whether or not the player is ready.
 *
 * Each note press is matched to the nearest unplayed target note of the same pitch within twice the timing
 * window. Inside the window it is on time (perfect in the inner 40%), outside it but within twice the window it
 * still counts as the right note but early or late. Anything else is a wrong note. `tick` marks notes that never
 * came as missed.
 */
export class TempoGrader implements Grader {
  readonly results: TargetResult[]
  private slots: Slot[]
  private held = new Map<number, number>()
  private readonly beatMs: number
  private readonly options: Required<Omit<TempoOptions, 'octaveOffset'>> & { octaveOffset: number }

  constructor(
    readonly exercise: Exercise,
    options: TempoOptions,
  ) {
    this.options = { inputOffsetMs: 0, octaveOffset: 0, ...options }
    this.beatMs = 60000 / exercise.tempo
    this.results = exercise.targets.map(() => emptyResult())
    this.slots = exercise.targets.flatMap((t, target) =>
      t.notes.map((_, noteIndex) => ({
        target,
        noteIndex,
        expected: this.options.startTime + t.start * this.beatMs + this.options.inputOffsetMs,
        matched: false,
        missed: false,
      })),
    )
  }

  /** The octave buttons can change mid-exercise; the player view keeps this up to date (see WaitGrader). */
  get octaveOffset(): number {
    return this.options.octaveOffset
  }

  set octaveOffset(value: number) {
    this.options.octaveOffset = value
  }

  /** The time a target's notes should be played, in ms. */
  expectedTime(target: number): number {
    const t = this.exercise.targets[target]
    return this.options.startTime + (t?.start ?? 0) * this.beatMs + this.options.inputOffsetMs
  }

  get current(): number {
    const open = this.slots.find((s) => !s.matched && !s.missed)
    return open ? open.target : this.exercise.targets.length
  }

  get finished(): boolean {
    return this.slots.every((s) => s.matched || s.missed)
  }

  noteOn(played: Played): Feedback[] {
    const { strictness } = this.exercise
    const { windowMs, octaveOffset } = this.options
    this.held.set(played.note, played.time)

    let best: Slot | undefined
    for (const slot of this.slots) {
      if (slot.matched || slot.missed) continue
      const tn = this.exercise.targets[slot.target]?.notes[slot.noteIndex]
      if (!tn || !matches(played.note, tn, strictness, octaveOffset)) continue
      const distance = Math.abs(played.time - slot.expected)
      if (distance > windowMs * 2) continue
      if (!best || distance < Math.abs(played.time - best.expected)) best = slot
    }

    if (!best) {
      const near = this.nearestTarget(played.time)
      const r = this.results[near]
      if (r) {
        r.wrongNotes++
        r.firstTry = false
      }
      return [{ kind: 'wrong', target: near, note: played.note }]
    }

    best.matched = true
    best.pressedAt = played.time
    const target = this.exercise.targets[best.target]
    const result = this.results[best.target] as TargetResult
    const offset = played.time - best.expected
    result.hits++
    result.offsetsMs.push(offset)
    const grade =
      Math.abs(offset) <= windowMs * 0.4
        ? 'perfect'
        : Math.abs(offset) <= windowMs
          ? 'good'
          : offset < 0
            ? 'early'
            : 'late'
    if (grade === 'early' || grade === 'late') result.firstTry = false

    const feedback: Feedback[] = [
      { kind: 'correct', target: best.target, note: played.note, grade, offsetMs: offset },
    ]

    if (strictness.velocity && target?.velocity) {
      const [lo, hi] = target.velocity
      if (played.velocity < lo || played.velocity > hi) {
        result.velocityMisses++
        result.firstTry = false
        feedback.push({
          kind: 'velocity',
          target: best.target,
          note: played.note,
          velocity: played.velocity,
          want: played.velocity < lo ? 'harder' : 'softer',
        })
      }
    }

    if (strictness.legato && best.target > 0) {
      const previous = this.exercise.targets[best.target - 1]
      const stillHeld = previous?.notes.some((tn) =>
        [...this.held.keys()].some((h) => h !== played.note && matches(h, tn, strictness, octaveOffset)),
      )
      if (!stillHeld) {
        result.legatoBreaks++
        feedback.push({ kind: 'detached', target: best.target })
      }
    }

    if (this.slots.filter((s) => s.target === best.target).every((s) => s.matched)) {
      feedback.push({ kind: 'complete', target: best.target })
    }
    if (this.finished) feedback.push({ kind: 'finished' })
    return feedback
  }

  noteOff(played: Played): Feedback[] {
    this.held.delete(played.note)
    if (!this.exercise.strictness.duration) return []
    // The most recent matched slot for this pitch that hasn't been released yet.
    const slot = [...this.slots]
      .reverse()
      .find((s) => s.pressedAt !== undefined && s.matched && this.isPitch(s, played.note))
    if (!slot || slot.pressedAt === undefined) return []
    const target = this.exercise.targets[slot.target]
    const result = this.results[slot.target] as TargetResult
    const wanted = (target?.dur ?? 1) * this.beatMs
    const held = played.time - slot.pressedAt
    const tolerance = Math.max(this.options.windowMs, wanted * 0.25)
    result.durationChecked = (result.durationChecked ?? 0) + 1
    if (Math.abs(held - wanted) <= tolerance) result.durationOk = (result.durationOk ?? 0) + 1
    slot.pressedAt = undefined
    return []
  }

  /** Marks notes whose time has passed without being played. Call regularly with the current time. */
  tick(now: number): Feedback[] {
    const feedback: Feedback[] = []
    for (const slot of this.slots) {
      if (slot.matched || slot.missed || now <= slot.expected + this.options.windowMs * 2) continue
      slot.missed = true
      const result = this.results[slot.target] as TargetResult
      result.missed++
      result.firstTry = false
      const note = this.exercise.targets[slot.target]?.notes[slot.noteIndex]?.midi ?? 0
      feedback.push({ kind: 'missed', target: slot.target, note })
    }
    if (feedback.length && this.finished) feedback.push({ kind: 'finished' })
    return feedback
  }

  private isPitch(slot: Slot, note: number): boolean {
    const tn = this.exercise.targets[slot.target]?.notes[slot.noteIndex]
    return Boolean(tn && matches(note, tn, this.exercise.strictness, this.options.octaveOffset))
  }

  private nearestTarget(time: number): number {
    let best = 0
    let bestDistance = Number.POSITIVE_INFINITY
    this.exercise.targets.forEach((_, i) => {
      const d = Math.abs(time - this.expectedTime(i))
      if (d < bestDistance) {
        best = i
        bestDistance = d
      }
    })
    return best
  }
}
