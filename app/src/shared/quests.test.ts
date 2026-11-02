import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS } from './achievements'
import type { Tier } from './progress'
import { EMPTY_SNAPSHOT } from './progress'
import {
  CHORD_SETS,
  CHORD_SWEEPS,
  chordSetSkills,
  clearedRungs,
  EAR_LADDERS,
  HARMONY_SETS,
  HARMONY_SWEEPS,
  MODE_SWEEPS,
  MODE_WHEEL,
  SCALE_SWEEPS,
  SWEEPS,
  sweepStage,
  sweepTiers,
  TRIALS,
  TUNE_SWEEPS,
  trialStage,
} from './quests'

const tiers = (n: number, tier: Tier | null) => Array.from({ length: n }, () => tier)

describe('sweepStage', () => {
  it('is the tier every key has reached', () => {
    expect(sweepStage([], 12)).toBeNull()
    expect(sweepStage(tiers(12, 'bronze'), 12)).toBe('bronze')
    expect(sweepStage([...tiers(11, 'silver'), 'bronze'], 12)).toBe('bronze')
    expect(sweepStage(tiers(12, 'silver'), 12)).toBe('silver')
    expect(sweepStage(tiers(12, 'gold'), 12)).toBe('gold')
  })

  it('falls short while any key is untouched', () => {
    expect(sweepStage(tiers(11, 'gold'), 12)).toBeNull()
    expect(sweepStage([...tiers(11, 'gold'), null], 12)).toBeNull()
  })

  it('counts platinum as gold', () => {
    expect(sweepStage(tiers(24, 'platinum'), 24)).toBe('gold')
  })
})

describe('sweep achievements', () => {
  const snapshotWith = (concept: string, keys: string[], tier: Tier) => ({
    ...EMPTY_SNAPSHOT,
    skills: Object.fromEntries(
      keys.map((k) => [`${concept}@${k}`, { tier, attempts: 1, clean: 1 }]),
    ) as never,
  })
  const earned = (snapshot: typeof EMPTY_SNAPSHOT) =>
    ACHIEVEMENTS.filter((a) => {
      const [value, target] = a.progress({ snapshot, goalMinutes: 30, today: '2026-11-02' })
      return value >= target
    }).map((a) => a.id)

  it('reads a full circle of bronze, silver and gold', () => {
    const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']
    expect(earned(snapshotWith('scale.major', keys.slice(1), 'gold'))).not.toContain('circle-walker')
    expect(earned(snapshotWith('scale.major', keys, 'bronze'))).toContain('circle-walker')
    expect(earned(snapshotWith('scale.major', keys, 'bronze'))).not.toContain('steady-hands')
    expect(earned(snapshotWith('scale.major', keys, 'silver'))).toContain('steady-hands')
    expect(earned(snapshotWith('scale.major', keys, 'gold'))).toContain('golden-circle')
  })

  it('does not mix up concepts that share a prefix', () => {
    const skills = {
      'triad.major.inv1@C': { tier: 'gold' as Tier },
      'triad.major@G': { tier: 'bronze' as Tier },
    }
    expect(sweepTiers(skills, 'triad.major')).toEqual(['bronze'])
  })

  it('has unique sweep ids', () => {
    expect(new Set(SWEEPS.map((s) => s.id)).size).toBe(SWEEPS.length)
  })
})

describe('rare mode achievements', () => {
  const earned = (skills: Record<string, Tier>) => {
    const snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: Object.fromEntries(Object.entries(skills).map(([id, tier]) => [id, { tier }])) as never,
    }
    return ACHIEVEMENTS.filter((a) => {
      const [value, target] = a.progress({ snapshot, goalMinutes: 30, today: '2026-11-02' })
      return value >= target
    }).map((a) => a.id)
  }

  it('needs all seven modes on the wheel', () => {
    expect(earned(Object.fromEntries(MODE_WHEEL.slice(1).map((id) => [id, 'bronze' as Tier])))).not.toContain(
      'wheel-of-modes',
    )
    expect(earned(Object.fromEntries(MODE_WHEEL.map((id) => [id, 'bronze' as Tier])))).toContain(
      'wheel-of-modes',
    )
  })

  it('needs every rare mode in all twelve keys', () => {
    const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']
    const all = Object.fromEntries(
      MODE_SWEEPS.flatMap((m) => keys.map((k) => [`${m.concept}@${k}`, 'bronze' as Tier])),
    )
    expect(earned(all)).toContain('off-the-beaten-mode')
    const { [`${MODE_SWEEPS[0]?.concept}@C`]: _drop, ...missing } = all
    expect(earned(missing)).not.toContain('off-the-beaten-mode')
  })
})

describe('other scale achievements', () => {
  const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']
  const earned = (concepts: string[]) => {
    const snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: Object.fromEntries(
        concepts.flatMap((c) => keys.map((k) => [`${c}@${k}`, { tier: 'bronze' as Tier }])),
      ) as never,
    }
    return ACHIEVEMENTS.filter((a) => {
      const [value, target] = a.progress({ snapshot, goalMinutes: 30, today: '2026-11-02' })
      return value >= target
    }).map((a) => a.id)
  }

  it('rewards one scale, then all six', () => {
    expect(earned([])).not.toContain('beyond-major-and-minor')
    expect(earned(['scale.blues'])).toContain('beyond-major-and-minor')
    expect(earned(['scale.blues'])).not.toContain('every-scale-in-the-book')
    expect(earned(SCALE_SWEEPS.map((s) => s.concept))).toContain('every-scale-in-the-book')
  })
})

describe('chord collection achievements', () => {
  const earned = (ids: string[]) => {
    const snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: Object.fromEntries(ids.map((id) => [id, { tier: 'bronze' as Tier }])) as never,
    }
    return ACHIEVEMENTS.filter((a) => {
      const [value, target] = a.progress({ snapshot, goalMinutes: 30, today: '2026-11-02' })
      return value >= target
    }).map((a) => a.id)
  }

  it('lists every chord of a family on three roots', () => {
    const ninths = CHORD_SETS.find((s) => s.id === 'ninths')
    expect(ninths && chordSetSkills(ninths)).toHaveLength(9)
  })

  it('needs every chord of a family, on every root', () => {
    const ninths = CHORD_SETS.find((s) => s.id === 'ninths')
    if (!ninths) throw new Error('missing ninths')
    const skills = chordSetSkills(ninths)
    expect(earned(skills.slice(1))).not.toContain('chord-collector')
    expect(earned(skills)).toContain('chord-collector')
  })

  it('wants every family and every chord sweep for the whole collection', () => {
    const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']
    const sets = CHORD_SETS.flatMap(chordSetSkills)
    const sweeps = CHORD_SWEEPS.flatMap((s) => keys.map((k) => `${s.concept}@${k}`))
    expect(earned([...sets, ...sweeps.slice(1)])).not.toContain('whole-collection')
    expect(earned([...sets, ...sweeps])).toContain('whole-collection')
  })
})

describe('harmony lab achievements', () => {
  const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']
  const earned = (ids: string[]) => {
    const snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: Object.fromEntries(ids.map((id) => [id, { tier: 'bronze' as Tier }])) as never,
    }
    return ACHIEVEMENTS.filter((a) => {
      const [value, target] = a.progress({ snapshot, goalMinutes: 30, today: '2026-11-02' })
      return value >= target
    }).map((a) => a.id)
  }

  it('counts a finished sweep, or a finished set', () => {
    const sweep = HARMONY_SWEEPS[0]
    const set = HARMONY_SETS[0]
    if (!sweep || !set) throw new Error('missing harmony quests')
    expect(earned(keys.slice(1).map((k) => `${sweep.concept}@${k}`))).not.toContain('in-the-lab')
    expect(earned(keys.map((k) => `${sweep.concept}@${k}`))).toContain('in-the-lab')
    expect(earned(set.skills)).toContain('in-the-lab')
    expect(earned(set.skills)).not.toContain('harmony-nerd')
  })

  it('wants all six for Harmony Nerd', () => {
    const all = [
      ...HARMONY_SWEEPS.flatMap((s) => keys.map((k) => `${s.concept}@${k}`)),
      ...HARMONY_SETS.flatMap((s) => s.skills),
    ]
    expect(earned(all)).toContain('harmony-nerd')
    // The secondary-dominant sweep and the reharmonising set share one skill, so drop every copy of it.
    expect(earned(all.filter((id) => id !== all[0]))).not.toContain('harmony-nerd')
  })
})

describe('ear trial achievements', () => {
  const earned = (ids: string[]) => {
    const snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: Object.fromEntries(ids.map((id) => [id, { tier: 'bronze' as Tier }])) as never,
    }
    return ACHIEVEMENTS.filter((a) => {
      const [value, target] = a.progress({ snapshot, goalMinutes: 30, today: '2026-11-02' })
      return value >= target
    }).map((a) => a.id)
  }

  it('needs every rung of a ladder', () => {
    const ladder = EAR_LADDERS[0]
    if (!ladder) throw new Error('no ladders')
    expect(earned(ladder.skills.slice(1))).not.toContain('good-ear')
    expect(earned(ladder.skills)).toContain('good-ear')
    expect(earned(ladder.skills)).not.toContain('big-ears')
    expect(earned(EAR_LADDERS.flatMap((l) => l.skills))).toContain('big-ears')
  })
})

describe('tempo trials', () => {
  const rungs = [60, 80, 100, 120, 140, 160]

  it('clears a rung once the best tempo reaches it', () => {
    expect(clearedRungs(null, rungs)).toBe(0)
    expect(clearedRungs(59, rungs)).toBe(0)
    expect(clearedRungs(60, rungs)).toBe(1)
    expect(clearedRungs(119, rungs)).toBe(3)
    expect(clearedRungs(200, rungs)).toBe(6)
  })

  it('gives bronze after a third, silver after two thirds and gold at the top', () => {
    expect(trialStage(undefined, rungs)).toBeNull()
    expect(trialStage(60, rungs)).toBeNull()
    expect(trialStage(80, rungs)).toBe('bronze')
    expect(trialStage(100, rungs)).toBe('bronze')
    expect(trialStage(120, rungs)).toBe('silver')
    expect(trialStage(140, rungs)).toBe('silver')
    expect(trialStage(160, rungs)).toBe('gold')
  })

  it('rewards a third of a trial, a whole trial, and all five', () => {
    const skills = (best: number, which = TRIALS) =>
      Object.fromEntries(which.map((t) => [t.skill, { tier: 'bronze' as Tier, bestTempo: best }])) as never
    const earned = (s: never) =>
      ACHIEVEMENTS.filter((a) => {
        const [value, target] = a.progress({
          snapshot: { ...EMPTY_SNAPSHOT, skills: s },
          goalMinutes: 30,
          today: '2026-11-02',
        })
        return value >= target
      }).map((a) => a.id)
    expect(earned(skills(60, TRIALS.slice(0, 1)))).not.toContain('on-the-beat')
    expect(earned(skills(80, TRIALS.slice(0, 1)))).toContain('on-the-beat')
    expect(earned(skills(160, TRIALS.slice(0, 1)))).toContain('full-speed')
    expect(earned(skills(160, TRIALS.slice(0, 1)))).not.toContain('metronome-mind')
    expect(earned(skills(160))).toContain('metronome-mind')
  })
})

describe('melody library achievements', () => {
  const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']
  const earned = (concepts: string[], on = keys) => {
    const snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: Object.fromEntries(
        concepts.flatMap((c) => on.map((k) => [`${c}@${k}`, { tier: 'bronze' as Tier }])),
      ) as never,
    }
    return ACHIEVEMENTS.filter((a) => {
      const [value, target] = a.progress({ snapshot, goalMinutes: 30, today: '2026-11-02' })
      return value >= target
    }).map((a) => a.id)
  }

  it('wants one tune in twelve keys, then all of them', () => {
    const first = TUNE_SWEEPS[0]?.concept ?? ''
    expect(earned([first], keys.slice(1))).not.toContain('songbook')
    expect(earned([first])).toContain('songbook')
    expect(earned([first])).not.toContain('whole-songbook')
    expect(earned(TUNE_SWEEPS.map((s) => s.concept))).toContain('whole-songbook')
  })
})
