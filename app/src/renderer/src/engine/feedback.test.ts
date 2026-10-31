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
})
