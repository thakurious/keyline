import { describe, expect, it } from 'vitest'
import { type PlayedExercise, sessionFeedback } from './feedback'
import { generate } from './generators'
import { scoreExercise } from './grader/score'
import { emptyResult } from './grader/types'

function played(wrongOnStep?: number, legatoBreaks = 0): PlayedExercise {
  const exercise = generate({ kind: 'progression', key: 'D', numerals: ['I', 'IV', 'V', 'I'] })
  const results = exercise.targets.map((t, i) => ({
    ...emptyResult(),
    hits: t.notes.length,
    wrongNotes: i === wrongOnStep ? 2 : 0,
    firstTry: i !== wrongOnStep,
    legatoBreaks: i === 1 ? legatoBreaks : 0,
  }))
  return { exercise, results, score: scoreExercise(exercise, results), attempts: 1 }
}

describe('sessionFeedback', () => {
  it('praises a clean session and says what the third star needs', () => {
    const text = sessionFeedback([played()], 2).join(' ')
    expect(text).toMatch(/without a single wrong note/)
    expect(text).toMatch(/third star/)
  })

  it('names the step with the most slips', () => {
    const text = sessionFeedback([played(2)], 1).join(' ')
    // Voice-led, the V arrives in first inversion.
    expect(text).toMatch(/Most of the slips came on A\/C♯ \(V6\)/)
    expect(text).toMatch(/second star/)
  })

  it('explains legato breaks in producer terms', () => {
    expect(sessionFeedback([played(undefined, 2)], 2).join(' ')).toMatch(/Legato string patches/)
  })

  it('talks about a made-up line only in terms of key, landings, bars and shape', () => {
    const exercise = generate({
      kind: 'create',
      key: 'C',
      brief: 'questionAnswer',
      numerals: ['I', 'V', 'V', 'I'],
    })
    const results = exercise.targets.map(() => emptyResult())
    const score = {
      ...scoreExercise(exercise, results),
      create: {
        inKey: 9,
        outOfKey: ['F♯'],
        emptyBars: [],
        landings: { ok: 2, total: 3, off: ['G'] },
        questionOpen: false,
        answerHome: true,
      },
    }
    const text = sessionFeedback([{ exercise, results, score, attempts: 1 }], 1).join(' ')
    expect(text).toMatch(/F♯ is outside it/)
    expect(text).toMatch(/2 times out of 3\. On G your first note/)
    expect(text).toMatch(/Your question ended on C/)
    expect(text).not.toMatch(/answer didn’t come home/)
    // A session of only Create exercises has no "steps right" summary: there were no steps to get right.
    expect(text).not.toMatch(/steps was right/)
  })
})
