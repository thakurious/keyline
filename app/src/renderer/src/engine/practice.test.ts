import { describe, expect, it } from 'vitest'
import { generate } from './generators'
import {
  buildDrill,
  DEFAULT_DRILL,
  type DrillConfig,
  type DrillKind,
  describeDrill,
  drillMeta,
  drillProblem,
  surpriseDrill,
} from './practice'

const RANGE: [number, number] = [48, 72]

function play(cfg: DrillConfig, seed = 7) {
  const session = buildDrill(cfg, seed)
  return {
    session,
    exercises: session.items.map((item, i) => generate(item.spec, { range: RANGE, seed: i })),
  }
}

describe('practice drills', () => {
  it('builds every kind of drill into exercises that generate', () => {
    const kinds: DrillKind[] = ['chords', 'scales', 'progressions', 'ear', 'melody']
    for (const kind of kinds) {
      const cfg = { ...DEFAULT_DRILL, kind, keys: ['C', 'Am', 'Eb', 'F#m'], length: 6 }
      expect(drillProblem(cfg), kind).toBeUndefined()
      const { session, exercises } = play(cfg)
      expect(session.kind).toBe('practice')
      expect(exercises.length, kind).toBeGreaterThan(0)
      for (const ex of exercises) expect(ex.targets.length, `${kind} ${ex.title}`).toBeGreaterThan(0)
      expect(describeDrill(cfg)).not.toMatch(/undefined|NaN/)
      expect(drillMeta(cfg)).not.toMatch(/undefined/)
    }
  })

  it('asks for exactly the number of chords chosen, five per key', () => {
    const { exercises } = play({ ...DEFAULT_DRILL, length: 23 })
    expect(exercises.map((e) => e.targets.length)).toEqual([5, 5, 5, 5, 3])
  })

  it('uses only the chosen positions', () => {
    const { exercises } = play({ ...DEFAULT_DRILL, positions: [1], length: 15 })
    for (const ex of exercises) for (const t of ex.targets) expect(t.chord?.numeral).toMatch(/6$/)
  })

  it('visits keys round the circle when asked', () => {
    const { session } = play({ ...DEFAULT_DRILL, keys: ['F', 'D', 'C', 'G'], order: 'circle', length: 20 })
    expect(session.items.map((i) => (i.spec as { key: string }).key)).toEqual(['C', 'G', 'D', 'F'])
  })

  it('plays borrowed chords only in major keys', () => {
    const cfg: DrillConfig = { ...DEFAULT_DRILL, chordSet: 'borrowed', keys: ['Am', 'D'], length: 10 }
    expect(drillProblem(cfg)).toBeUndefined()
    const { session } = play(cfg)
    expect(session.items.every((i) => (i.spec as { key: string }).key === 'D')).toBe(true)
    expect(drillProblem({ ...cfg, keys: ['Am'] })).toMatch(/major key/)
  })

  it('matches progressions to keys of their own mode', () => {
    const cfg: DrillConfig = {
      ...DEFAULT_DRILL,
      kind: 'progressions',
      keys: ['G', 'Dm'],
      progressions: ['I-V-vi-IV', 'i-bVI-bIII-bVII'],
      length: 8,
    }
    for (const item of buildDrill(cfg, 3).items) {
      const spec = item.spec as { key: string; numerals: string[] }
      expect(spec.key.endsWith('m')).toBe(spec.numerals[0] === 'i')
    }
    expect(drillProblem({ ...cfg, keys: ['C'], progressions: ['i-bVI-bIII-bVII'] })).toMatch(/fits/)
  })

  it('turns difficulty into hints and octave strictness', () => {
    expect(buildDrill({ ...DEFAULT_DRILL, difficulty: 'gentle' }, 1).hints).toBe('all')
    expect(buildDrill({ ...DEFAULT_DRILL, difficulty: 'steady' }, 1).hints).toBe('first')
    const expert = buildDrill({ ...DEFAULT_DRILL, difficulty: 'expert' }, 1)
    expect(expert.hints).toBe('name')
    expect(expert.items[0]?.octave).toBe('exact')
    expect(buildDrill({ ...DEFAULT_DRILL, difficulty: 'demanding' }, 1).items[0]?.octave).toBe('pitchClass')
    // Ear and melody drills always show what they can.
    expect(buildDrill({ ...DEFAULT_DRILL, kind: 'melody', difficulty: 'expert' }, 1).hints).toBe('all')
  })

  it('reports what is missing', () => {
    expect(drillProblem({ ...DEFAULT_DRILL, keys: [] })).toMatch(/key/)
    expect(drillProblem({ ...DEFAULT_DRILL, positions: [] })).toMatch(/position/)
  })

  it('always surprises with a drill that works', () => {
    for (let seed = 0; seed < 200; seed++) {
      const cfg = surpriseDrill(seed % 3 ? ['C', 'G', 'Am', 'Dm', 'Bb'] : [], seed)
      expect(drillProblem(cfg), JSON.stringify(cfg)).toBeUndefined()
      expect(play(cfg, seed).exercises.length).toBeGreaterThan(0)
    }
  })
})
