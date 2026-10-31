import type { Exercise } from './exercise'
import type { ExerciseScore } from './grader/score'
import type { TargetResult } from './grader/types'
import type { Take } from './take'

export interface PlayedExercise {
  exercise: Exercise
  score: ExerciseScore
  results: TargetResult[]
  attempts: number
  /** Played in tempo mode (timing graded), the evidence gold needs. */
  tempo?: boolean
  /** What the player actually played in this attempt, for export. */
  take?: Take
}

/** What to call a step when talking about it: "the A chord", "F♯", "vii°". */
function stepName(exercise: Exercise, index: number): string {
  const t = exercise.targets[index]
  if (!t) return 'one step'
  if (t.chord) return t.chord.numeral ? `${t.chord.symbol} (${t.chord.numeral})` : t.chord.symbol
  return t.notes.map((n) => n.label).join(' ')
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

/**
 * A teacher's comments on a session, in plain sentences, built from what actually happened.
 * Praise first when it's earned, then the one thing most worth fixing, then what the next star needs.
 */
export function sessionFeedback(played: PlayedExercise[], stars: number): string[] {
  const out: string[] = []
  const hits = played.reduce((a, p) => a + p.score.hits, 0)
  const wrong = played.reduce((a, p) => a + p.score.wrongNotes, 0)
  const missed = played.reduce((a, p) => a + p.score.missed, 0)
  const legato = played.reduce((a, p) => a + p.score.legatoBreaks, 0)
  const velocity = played.reduce((a, p) => a + p.score.velocityMisses, 0)
  const steps = played.reduce((a, p) => a + p.exercise.targets.length, 0)

  if (wrong === 0 && missed === 0) {
    out.push(
      `Every one of the ${steps} steps was right, without a single wrong note. That is exactly the habit we are building: get it right first, and speed will come on its own.`,
    )
  } else {
    out.push(
      `You played ${plural(hits, 'note', 'notes')} correctly and ${plural(wrong + missed, 'note', 'notes')} went astray. That is a good session to build on.`,
    )
    // The single step with the most slips is the most useful thing to point at.
    let worst: { exercise: PlayedExercise; index: number; count: number } | undefined
    for (const p of played) {
      p.results.forEach((r, index) => {
        const count = r.wrongNotes + r.missed
        if (count > 0 && (!worst || count > worst.count)) worst = { exercise: p, index, count }
      })
    }
    if (worst) {
      out.push(
        `Most of the slips came on ${stepName(worst.exercise.exercise, worst.index)}. Before your next session, play just that step slowly on its own five or six times, and watch your hand as it moves into it.`,
      )
    }
  }

  if (legato > 0) {
    out.push(
      `${legato === 1 ? 'One note was' : `${legato} notes were`} let go too early. For a joined-up line, keep each key down until the next one is already sounding. Legato string patches listen for that overlap.`,
    )
  }
  if (velocity > 0) {
    out.push(
      'Some notes came out at the wrong strength. Before you press, decide how loud you want the note, then let the weight of the finger do it rather than pushing.',
    )
  }

  const offsets = played.flatMap((p) => p.results.flatMap((r) => r.offsetsMs))
  if (offsets.length >= 4) {
    const avg = offsets.reduce((a, b) => a + b, 0) / offsets.length
    if (avg > 40)
      out.push(
        'Your notes tended to land a little after the beat. Try feeling the click as the moment the key reaches the bottom, not the moment you start moving.',
      )
    else if (avg < -40)
      out.push(
        'Your notes tended to land a little ahead of the beat. That is very common. Wait for the click, and let it pull the note out of you.',
      )
  }

  if (stars === 1)
    out.push(
      'For the second star, play every exercise once more without a wrong note. Speed doesn’t come into it.',
    )
  else if (stars === 2) out.push('For the third star, get every step right the first time you play it.')
  else if (stars === 0)
    out.push('Take this one again in wait mode, slowly. The lane will wait for you as long as you need.')
  return out
}
