import { EMPTY_SNAPSHOT, type Snapshot } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { COURSE } from '@/content'
import { INSTRUMENTS } from './instruments'
import { isUnlocked, UNLOCKS, unlockStatus } from './unlocks'

const missionIds = new Set(COURSE.flatMap((a) => a.missions.map((m) => m.id)))
const passed = (...ids: string[]): Snapshot => ({
  ...EMPTY_SNAPSHOT,
  missions: Object.fromEntries(
    ids.map((id) => [id, { stars: 1, bestAccuracy: 1, attempts: 1, lastPlayed: '', testedOut: false }]),
  ),
})

describe('instrument unlocks', () => {
  it('only name instruments and missions that exist', () => {
    const instruments = new Set(INSTRUMENTS.map((i) => i.id))
    for (const [id, rule] of Object.entries(UNLOCKS)) {
      expect(instruments.has(id), id).toBe(true)
      if (rule.kind === 'mission') expect(missionIds.has(rule.mission), `${id} → ${rule.mission}`).toBe(true)
    }
  })

  it('keeps a free starter set and spreads the rest over the course', () => {
    const free = INSTRUMENTS.filter((i) => !UNLOCKS[i.id])
    expect(free.length).toBeGreaterThanOrEqual(8)
    expect(free.map((i) => i.id)).toContain('piano')
    expect(Object.keys(UNLOCKS).length).toBeGreaterThan(50)
  })

  it('opens with a passed mission and says how to earn what is shut', () => {
    expect(isUnlocked('violas', EMPTY_SNAPSHOT)).toBe(false)
    expect(unlockStatus('violas', EMPTY_SNAPSHOT).how).toBe('Pass 2.C, The Long Road Home.')
    expect(isUnlocked('violas', passed('2.C'))).toBe(true)
    expect(isUnlocked('piano', EMPTY_SNAPSHOT)).toBe(true)
  })

  it('opens by level and by skills', () => {
    expect(unlockStatus('strumstick', EMPTY_SNAPSHOT).progress).toEqual([1, 5])
    expect(isUnlocked('strumstick', { ...EMPTY_SNAPSHOT, xp: 50 * 16 })).toBe(true)
    const skill = (tier: 'bronze' | 'silver') => ({
      attempts: 1,
      clean: 1,
      cleanDays: [],
      tempoClean: 0,
      bestTempo: null,
      tier,
      card: null,
      due: null,
      firstReview: null,
      lastReview: null,
      lapses: 0,
      reviews: 0,
    })
    const snap = {
      ...EMPTY_SNAPSHOT,
      skills: { 'rhythm.a@C': skill('silver'), 'rhythm.b@C': skill('silver'), 'rhythm.c@C': skill('bronze') },
    }
    expect(unlockStatus('marimba-vcsl', snap)).toMatchObject({ unlocked: true, progress: [2, 2] })
  })
})
