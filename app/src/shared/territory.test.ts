import { describe, expect, it } from 'vitest'
import type { SkillProgress, Tier } from './progress'
import { coreSkills, KEY_IDS, keyTerritory, nextKeyToClaim, territoryCount } from './territory'

const skill = (tier: Tier | null) => ({ tier }) as SkillProgress

function skillsFor(key: string, tier: Tier | null, only?: number) {
  return Object.fromEntries(
    coreSkills(key)
      .slice(0, only)
      .map((c) => [`${c.concept}@${key}`, skill(tier)]),
  )
}

describe('key territories', () => {
  it('has 24 distinct keys, each with a core set', () => {
    expect(new Set(KEY_IDS).size).toBe(24)
    for (const k of KEY_IDS) expect(coreSkills(k)).toHaveLength(3)
  })
  it('is fogged with nothing, seen with one Bronze skill anywhere in the key', () => {
    expect(keyTerritory('D', {})).toBe('fogged')
    expect(keyTerritory('D', { 'chord.major@D': skill('bronze') })).toBe('seen')
    expect(keyTerritory('D', { 'chord.major@D': skill(null) })).toBe('fogged')
    expect(keyTerritory('D', { 'scale.major@G': skill('gold') })).toBe('fogged')
  })
  it('moves up as the whole core set reaches Silver, Gold and Platinum', () => {
    expect(keyTerritory('D', skillsFor('D', 'silver', 2))).toBe('seen')
    expect(keyTerritory('D', skillsFor('D', 'silver'))).toBe('claimed')
    expect(keyTerritory('D', skillsFor('D', 'gold'))).toBe('fortified')
    expect(keyTerritory('D', skillsFor('D', 'platinum'))).toBe('crowned')
    expect(keyTerritory('Dm', skillsFor('Dm', 'gold'))).toBe('fortified')
  })
  it('counts keys, and suggests the seen key closest to claimed, else the first open fogged one', () => {
    const skills = {
      ...skillsFor('C', 'silver'),
      ...skillsFor('G', 'bronze', 1),
      ...skillsFor('F', 'silver', 2),
    }
    expect(territoryCount(skills)).toBe(1)
    expect(territoryCount(skills, 'seen')).toBe(3)
    expect(nextKeyToClaim(skills)).toBe('F')
    expect(nextKeyToClaim({}, (k) => k !== 'C')).toBe('G')
    expect(nextKeyToClaim({}, () => false)).toBeUndefined()
  })
})
