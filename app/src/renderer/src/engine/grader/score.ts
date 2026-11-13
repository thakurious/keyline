import type { Exercise } from '../exercise'
import type { CreateReport } from './create'
import type { TargetResult } from './types'

export interface ExerciseScore {
  /** Correct notes / (correct + wrong + missed). */
  accuracy: number
  hits: number
  wrongNotes: number
  missed: number
  /** No wrong or missed notes at all. */
  clean: boolean
  /** Every target right on the first try. */
  firstTryClean: boolean
  /** Tempo exercises: share of hits inside the timing window (undefined in wait mode). */
  onTime?: number
  /** Typical timing offset, ms (tempo mode). */
  medianOffsetMs?: number
  /** Typical time to complete a step, ms (wait mode). */
  medianResponseMs?: number
  legatoBreaks: number
  velocityMisses: number
  /** Duration exercises: share of released notes held for about the right length (undefined when not graded). */
  heldRight?: number
  /** Create exercises: what the made-up line did, for the teacher's comments. */
  create?: CreateReport
}

function median(values: number[]): number | undefined {
  if (!values.length) return undefined
  const s = [...values].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2
}

export function scoreExercise(exercise: Exercise, results: TargetResult[], windowMs = 80): ExerciseScore {
  const sum = (f: (r: TargetResult) => number) => results.reduce((a, r) => a + f(r), 0)
  const hits = sum((r) => r.hits)
  const wrongNotes = sum((r) => r.wrongNotes)
  const missed = sum((r) => r.missed)
  const offsets = results.flatMap((r) => r.offsetsMs)
  const total = hits + wrongNotes + missed
  return {
    accuracy: total ? hits / total : 0,
    hits,
    wrongNotes,
    missed,
    clean: wrongNotes === 0 && missed === 0,
    firstTryClean: results.every((r) => r.firstTry),
    onTime:
      exercise.strictness.timing && offsets.length
        ? offsets.filter((o) => Math.abs(o) <= windowMs).length / offsets.length
        : undefined,
    medianOffsetMs: median(offsets),
    medianResponseMs: median(results.flatMap((r) => (r.responseMs === undefined ? [] : [r.responseMs]))),
    heldRight:
      exercise.strictness.duration && sum((r) => r.durationChecked ?? 0)
        ? sum((r) => r.durationOk ?? 0) / sum((r) => r.durationChecked ?? 0)
        : undefined,
    legatoBreaks: sum((r) => r.legatoBreaks),
    velocityMisses: sum((r) => r.velocityMisses),
  }
}

/**
 * Stars for a mission, from the final attempt at each of its exercises (docs/03 §9.5).
 * 1★ ≥ 90% correct · 2★ ≥ 95% and every exercise clean · 3★ ≥ 98%, everything right first time, and on time.
 */
export function missionStars(scores: ExerciseScore[]): 0 | 1 | 2 | 3 {
  if (!scores.length) return 0
  const hits = scores.reduce((a, s) => a + s.hits, 0)
  const total = scores.reduce((a, s) => a + s.hits + s.wrongNotes + s.missed, 0)
  const accuracy = total ? hits / total : 0
  const clean = scores.every((s) => s.clean && s.legatoBreaks === 0)
  const firstTry = scores.every((s) => s.firstTryClean)
  const onTime = scores.every((s) => s.onTime === undefined || s.onTime >= 0.9)
  const held = scores.every((s) => s.heldRight === undefined || s.heldRight >= 0.8)
  if (accuracy >= 0.98 && clean && firstTry && onTime && held) return 3
  if (accuracy >= 0.95 && clean) return 2
  if (accuracy >= 0.9) return 1
  return 0
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy'

/**
 * How well a skill was remembered, read from the playing itself (docs/03 §9.3), for spaced repetition.
 * Wrong notes mean it wasn't remembered; slow or out-of-time playing means it was, with effort.
 */
export function reviewRating(score: ExerciseScore): ReviewRating {
  if (!score.clean) return 'again'
  const slow = (score.medianResponseMs ?? 0) > 2500
  const offBeat = score.onTime !== undefined && score.onTime < 0.8
  const heldWrong = score.heldRight !== undefined && score.heldRight < 0.6
  if (slow || offBeat || heldWrong || score.legatoBreaks > 0 || score.velocityMisses > 0) return 'hard'
  const quick = score.medianResponseMs !== undefined && score.medianResponseMs < 1200
  const tight =
    (score.onTime === undefined || score.onTime >= 0.95) &&
    (score.heldRight === undefined || score.heldRight >= 0.8)
  return score.firstTryClean && quick && tight ? 'easy' : 'good'
}
