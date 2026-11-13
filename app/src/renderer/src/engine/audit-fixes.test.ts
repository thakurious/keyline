import { describe, expect, it } from 'vitest'
import { generate } from './generators'
import { missionStars, scoreExercise } from './grader/score'
import { TempoGrader } from './grader/tempo'
import { buildDrill, DEFAULT_DRILL, drillProblem } from './practice'

describe('audit fixes', () => {
  it('triads with only the third inversion ticked are refused, and still generate if forced', () => {
    const cfg = { ...DEFAULT_DRILL, kind: 'chords' as const, chordSet: 'triads' as const, positions: [3] }
    expect(drillProblem(cfg)).toMatch(/third inversion/)
    const session = buildDrill(cfg, 1)
    for (const item of session.items)
      expect(() => generate(item.spec, { range: [48, 72], seed: 1 })).not.toThrow()
  })

  it('a note held far too short does not score as held right', () => {
    const ex = generate({ kind: 'rhythm', pattern: [2, 2], repeat: 1 }, { range: [48, 72], seed: 1 })
    expect(ex.strictness.duration).toBe(true)
    const beatMs = 60000 / ex.tempo
    const run = (holdFraction: number) => {
      const g = new TempoGrader(ex, { startTime: 0, windowMs: 80 })
      for (const t of ex.targets) {
        const note = t.notes[0]?.midi ?? 60
        const at = t.start * beatMs
        g.noteOn({ note, velocity: 80, time: at })
        g.noteOff({ note, velocity: 0, time: at + t.dur * beatMs * holdFraction })
      }
      return scoreExercise(ex, g.results)
    }
    const good = run(1)
    const short = run(0.1)
    expect(good.heldRight).toBe(1)
    expect(short.heldRight).toBe(0)
    expect(missionStars([short])).toBeLessThan(3)
  })
})
