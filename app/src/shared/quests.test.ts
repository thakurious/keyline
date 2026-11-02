import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS } from './achievements'
import type { Tier } from './progress'
import { EMPTY_SNAPSHOT } from './progress'
import { SWEEPS, sweepStage, sweepTiers } from './quests'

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
