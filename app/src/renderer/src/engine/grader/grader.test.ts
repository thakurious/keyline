import { describe, expect, it } from 'vitest'
import { generate } from '../generators'
import { missionStars, reviewRating, scoreExercise } from './score'
import { TempoGrader } from './tempo'
import type { Feedback } from './types'
import { WaitGrader } from './wait'

const kinds = (fb: Feedback[]) => fb.map((f) => f.kind)

/** Presses and releases notes in order with a fixed gap, returning all feedback. */
function play(grader: WaitGrader, notes: number[], gap = 400, velocity = 80, legato = false) {
  const out: Feedback[] = []
  let t = 1000
  notes.forEach((note, i) => {
    out.push(...grader.noteOn({ note, velocity, time: t }))
    if (!legato) out.push(...grader.noteOff({ note, velocity: 0, time: t + gap / 2 }))
    else if (i > 0) out.push(...grader.noteOff({ note: notes[i - 1] ?? 0, velocity: 0, time: t + 30 }))
    t += gap
  })
  return out
}

describe('WaitGrader: lines', () => {
  const scale = generate({ kind: 'scale', key: 'C' }, { range: [48, 72] })
  const notes = scale.targets.map((t) => t.notes[0]?.midi ?? 0)

  it('walks through a clean scale', () => {
    const g = new WaitGrader(scale)
    const fb = play(g, notes)
    expect(g.finished).toBe(true)
    expect(kinds(fb).at(-1)).toBe('finished')
    const score = scoreExercise(scale, g.results)
    expect(score.accuracy).toBe(1)
    expect(score.firstTryClean).toBe(true)
  })

  it('waits on a wrong note and counts it', () => {
    const g = new WaitGrader(scale)
    play(g, [notes[0] ?? 0, (notes[1] ?? 0) + 1, notes[1] ?? 0])
    expect(g.current).toBe(2)
    expect(g.results[1]?.wrongNotes).toBe(1)
    expect(g.results[1]?.firstTry).toBe(false)
  })

  it('accepts the octave buttons when told about them', () => {
    const g = new WaitGrader(scale, { octaveOffset: 12 })
    play(
      g,
      notes.map((n) => n + 12),
    )
    expect(g.finished).toBe(true)
  })
})

describe('WaitGrader: chords', () => {
  const prog = generate({ kind: 'progression', key: 'C', numerals: ['I', 'IV'] }, { range: [48, 72] })

  it('completes a chord only when all its notes are down together', () => {
    const g = new WaitGrader(prog)
    expect(kinds(g.noteOn({ note: 60, velocity: 80, time: 0 }))).toEqual(['correct'])
    g.noteOn({ note: 64, velocity: 80, time: 10 })
    expect(kinds(g.noteOn({ note: 67, velocity: 80, time: 20 }))).toEqual(['correct', 'complete'])
  })

  it('lets common notes stay held into the next chord', () => {
    const g = new WaitGrader(prog)
    for (const n of [60, 64, 67]) g.noteOn({ note: n, velocity: 80, time: 0 })
    // I (C E G) to IV (C F A): keep C down, move E→F and G→A.
    g.noteOff({ note: 64, velocity: 0, time: 500 })
    g.noteOff({ note: 67, velocity: 0, time: 500 })
    g.noteOn({ note: 65, velocity: 80, time: 520 })
    const fb = g.noteOn({ note: 69, velocity: 80, time: 530 })
    expect(kinds(fb)).toEqual(['correct', 'complete', 'finished'])
    expect(scoreExercise(prog, g.results).clean).toBe(true)
  })
})

describe('WaitGrader: touch', () => {
  it('asks for a softer or harder note until it is in the band', () => {
    const ex = generate({ kind: 'velocity', bands: ['soft'], count: 1 })
    const g = new WaitGrader(ex)
    const note = ex.targets[0]?.notes[0]?.midi ?? 60
    const fb = g.noteOn({ note, velocity: 110, time: 0 })
    expect(fb[0]).toMatchObject({ kind: 'velocity', want: 'softer' })
    g.noteOff({ note, velocity: 0, time: 100 })
    expect(kinds(g.noteOn({ note, velocity: 40, time: 200 }))).toContain('complete')
    expect(g.results[0]?.velocityMisses).toBe(1)
  })

  it('flags detached notes in legato exercises', () => {
    const ex = generate({ kind: 'legato', key: 'C', degrees: [1, 2, 3] })
    const notes = ex.targets.map((t) => t.notes[0]?.midi ?? 0)
    const joined = new WaitGrader(ex)
    expect(kinds(play(joined, notes, 300, 80, true))).not.toContain('detached')
    const detached = new WaitGrader(ex)
    expect(kinds(play(detached, notes, 300, 80, false))).toContain('detached')
  })
})

describe('TempoGrader', () => {
  const ex = { ...generate({ kind: 'rhythm', pattern: [1, 1, 1, 1], repeat: 1, tempo: 60 }), tempo: 60 }
  const note = ex.targets[0]?.notes[0]?.midi ?? 60

  it('grades timing against the beat, allowing for the player’s offset', () => {
    const g = new TempoGrader(ex, { startTime: 0, windowMs: 80, inputOffsetMs: 20 })
    const grades = [20, 1070, 2100, 3180].map((t) => {
      const fb = g.noteOn({ note, velocity: 80, time: t })
      g.noteOff({ note, velocity: 0, time: t + 900 })
      return fb.find((f) => f.kind === 'correct')
    })
    expect(grades.map((f) => f && 'grade' in f && f.grade)).toEqual(['perfect', 'good', 'good', 'late'])
    expect(g.finished).toBe(true)
  })

  it('marks notes that never came as missed', () => {
    const g = new TempoGrader(ex, { startTime: 0, windowMs: 80 })
    g.noteOn({ note, velocity: 80, time: 0 })
    const fb = g.tick(5000)
    expect(fb.filter((f) => f.kind === 'missed')).toHaveLength(3)
    expect(scoreExercise(ex, g.results).accuracy).toBeCloseTo(0.25)
  })

  it('counts a wrong pitch as a wrong note, not a hit', () => {
    const g = new TempoGrader(ex, { startTime: 0, windowMs: 80 })
    expect(kinds(g.noteOn({ note: note + 1, velocity: 80, time: 0 }))).toEqual(['wrong'])
  })

  it('checks how long notes are held', () => {
    const g = new TempoGrader(ex, { startTime: 0, windowMs: 80 })
    g.noteOn({ note, velocity: 80, time: 0 })
    g.noteOff({ note, velocity: 0, time: 950 })
    g.noteOn({ note, velocity: 80, time: 1000 })
    g.noteOff({ note, velocity: 0, time: 1200 })
    expect(g.results[0]?.durationOk).toBe(1)
    expect(g.results[1]?.durationOk).toBeUndefined()
  })
})

describe('stars and review ratings', () => {
  const base = {
    accuracy: 1,
    hits: 50,
    wrongNotes: 0,
    missed: 0,
    clean: true,
    firstTryClean: true,
    legatoBreaks: 0,
    velocityMisses: 0,
  }

  it('awards stars for accuracy first', () => {
    expect(missionStars([base])).toBe(3)
    expect(missionStars([{ ...base, firstTryClean: false }])).toBe(2)
    expect(missionStars([{ ...base, hits: 48, wrongNotes: 2, clean: false }])).toBe(1)
    expect(missionStars([{ ...base, hits: 40, wrongNotes: 10, clean: false }])).toBe(0)
  })

  it('never gives three stars for clean but off-beat tempo playing', () => {
    expect(missionStars([{ ...base, onTime: 0.7 }])).toBe(2)
  })

  it('rates reviews from the playing', () => {
    expect(reviewRating({ ...base, clean: false, wrongNotes: 1 })).toBe('again')
    expect(reviewRating({ ...base, medianResponseMs: 4000 })).toBe('hard')
    expect(reviewRating({ ...base, medianResponseMs: 1800, firstTryClean: true })).toBe('good')
    expect(reviewRating({ ...base, medianResponseMs: 700 })).toBe('easy')
  })
})

describe('octave buttons during an exercise', () => {
  it('follows a shift made after the exercise began', () => {
    const ex = generate(
      {
        kind: 'passage',
        title: 'Low C',
        key: 'C',
        notes: [{ midi: 36, start: 0, dur: 1 }],
        keepRegister: true,
      },
      { range: [48, 72] },
    )
    expect(ex.octaveHint).toBe(-1)
    // At the start the buttons are in the middle; the player presses octave down, then plays the low C.
    const g = new WaitGrader(ex, { octaveOffset: 12 * (0 - ex.octaveHint) })
    g.octaveOffset = 12 * (-1 - ex.octaveHint)
    expect(g.noteOn({ note: 36, velocity: 80, time: 0 })[0]?.kind).not.toBe('wrong')
    expect(g.finished).toBe(true)
  })
})
