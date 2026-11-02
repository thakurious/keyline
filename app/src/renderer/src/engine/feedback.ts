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
  /** The tempo (BPM) of a tempo-mode attempt, which the tempo trials keep as the skill's best. */
  bpm?: number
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
export function sessionFeedback(all: PlayedExercise[], stars: number): string[] {
  const out: string[] = []
  const made = all.filter((p) => p.exercise.create)
  const played = all.filter((p) => !p.exercise.create)
  if (!played.length) return [...madeFeedback(made), ...nextStar(stars)]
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

  return [...out, ...madeFeedback(made), ...nextStar(stars)]
}

/** One paragraph per made-up line; when there are several, each is introduced by its exercise. */
function madeFeedback(made: PlayedExercise[]): string[] {
  if (made.length <= 1) return made.flatMap((p) => createFeedback(p))
  return made.map((p) => {
    const text = createFeedback(p).join(' ')
    return `${p.exercise.title}: ${text.charAt(0).toLowerCase()}${text.slice(1)}`
  })
}

function nextStar(stars: number): string[] {
  if (stars === 1)
    return [
      'For the second star, play every exercise once more without a wrong note. Speed doesn’t come into it.',
    ]
  if (stars === 2) return ['For the third star, get every step right the first time you play it.']
  if (stars === 0)
    return ['Take this one again in wait mode, slowly. The lane will wait for you as long as you need.']
  return []
}

function list(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
}

/**
 * Comments on something the player made up. Never about taste: only whether it stayed in the key, where it landed
 * when the chords changed, whether every bar had something in it, and the shape the brief asked for.
 */
export function createFeedback(p: PlayedExercise): string[] {
  const brief = p.exercise.create
  const r = p.score.create
  if (!brief || !r) return []
  const out: string[] = []
  if (r.inKey === 0 && !r.outOfKey.length) {
    out.push(
      `Nothing was played over the backing this time. Start with just one note per bar, a chord note from the outlined keys, and let the line grow from there.`,
    )
    return out
  }
  out.push(
    r.outOfKey.length === 0
      ? `Every note you made up was in ${brief.scaleName}, so nothing you played clashed with the key.`
      : `Most of your line stayed in ${brief.scaleName}, but ${list(r.outOfKey)} ${r.outOfKey.length === 1 ? 'is' : 'are'} outside it, which is why ${r.outOfKey.length === 1 ? 'that note' : 'those notes'} sounded sour. Keep to the notes of the scale and you can’t go wrong.`,
  )
  if (r.landings.total > 0)
    out.push(
      r.landings.ok === r.landings.total
        ? 'Each time the chord changed, the first note you played was one of its notes. That is what makes a line sound as if it belongs to the harmony underneath.'
        : `When the chord changed you landed on one of its notes ${r.landings.ok} times out of ${r.landings.total}. On ${list([...new Set(r.landings.off)])} your first note wasn’t in the chord, so it rubbed against the backing. As each chord arrives, aim for one of the outlined keys; the notes in between can be anything in the key.`,
    )
  if (r.emptyBars.length)
    out.push(
      `${r.emptyBars.length === 1 ? `Bar ${r.emptyBars[0]} was` : `Bars ${list(r.emptyBars.map(String))} were`} left empty. Rests are good inside a phrase, but give every bar at least one note so the line keeps moving.`,
    )
  if (brief.brief === 'questionAnswer') {
    if (r.questionOpen && r.answerHome)
      out.push(
        `Your question stopped away from ${brief.tonicName} and your answer came home to it. That open-then-closed shape is what makes two phrases sound like a pair.`,
      )
    else {
      if (!r.questionOpen)
        out.push(
          `Your question ended on ${brief.tonicName}, which makes it sound finished already. End the first half on another note, the 2nd or the 5th of the key are good choices, so it asks to be answered.`,
        )
      if (!r.answerHome)
        out.push(
          `Your answer didn’t come home. Make its last note ${brief.tonicName}, and you will hear the pair close.`,
        )
    }
  }
  if (brief.brief === 'theme')
    out.push(
      r.endedHome
        ? `Your theme ends on ${brief.tonicName}, so it comes to rest at the end of the loop. Save it as a MIDI file below and you have the start of a cue.`
        : `Your theme doesn’t end on ${brief.tonicName}, so it sounds unfinished. Next time, plan the last note first and work towards it.`,
    )
  return out
}
