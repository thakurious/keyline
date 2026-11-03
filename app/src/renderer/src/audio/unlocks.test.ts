import { EMPTY_SNAPSHOT, type Snapshot } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { COURSE } from '@/content'
import { INSTRUMENTS } from './instruments'
import { ALTERNATES, isUnlocked, UNLOCKS, unlockStatus } from './unlocks'

const missionIds = new Set(COURSE.flatMap((a) => a.missions.map((m) => m.id)))
const passed = (...ids: string[]): Snapshot => ({
  ...EMPTY_SNAPSHOT,
  missions: Object.fromEntries(
    ids.map((id) => [id, { stars: 1, bestAccuracy: 1, attempts: 1, lastPlayed: '', testedOut: false }]),
  ),
})

/** Where a mission falls in the course: the Acts in order, then the style paths and branches. */
const order = (id: string) => COURSE.flatMap((a) => a.missions.map((m) => m.id)).indexOf(id)
const at = (instrument: string) => {
  const rule = UNLOCKS[instrument]
  return rule?.kind === 'mission' ? order(rule.mission) : Number.NaN
}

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
    expect(isUnlocked('string-orchestra', EMPTY_SNAPSHOT)).toBe(false)
    expect(unlockStatus('string-orchestra', EMPTY_SNAPSHOT).how).toBe('Pass 2.C, The Long Road Home.')
    expect(isUnlocked('string-orchestra', passed('2.C'))).toBe(true)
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

  it('builds the orchestra in order: sections in score order, then the sections themselves', () => {
    const chains = {
      strings: ['violins', 'violas', 'cellos', 'basses', 'string-orchestra'],
      woodwinds: ['flute-vsco', 'oboe', 'clarinet-vsco', 'bassoon'],
      brass: ['horn-vsco', 'trumpet-vsco', 'trombone', 'tuba'],
      percussion: ['timpani', 'glockenspiel', 'xylophone', 'marimba', 'vibraphone', 'tubular-bells'],
    }
    for (const [section, ids] of Object.entries(chains)) {
      const places = ids.map(at)
      expect(places.every(Number.isFinite), section).toBe(true)
      expect(places, section).toEqual([...places].sort((a, b) => a - b))
    }
    // Each section starts no earlier than the one before it, and the choir comes after the last of the percussion.
    const starts = Object.values(chains).map((ids) => at(ids[0] as string))
    expect(starts).toEqual([...starts].sort((a, b) => a - b))
    expect(at('choir')).toBeGreaterThanOrEqual(at('tubular-bells'))
  })
})

describe('second ways to unlock', () => {
  it('only name instruments that have a first rule', () => {
    for (const id of Object.keys(ALTERNATES)) expect(UNLOCKS[id], id).toBeDefined()
  })
  it('open the instrument by skill and say both ways when shut', () => {
    expect(isUnlocked('strings-pizz', EMPTY_SNAPSHOT)).toBe(false)
    expect(unlockStatus('strings-pizz', EMPTY_SNAPSHOT).how).toBe(
      'Pass 2.10, Home, away and back, or reach silver in 1 rhythm skills.',
    )
    const skilled: Snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: { 'rhythm.pulse@C': { tier: 'silver' } as Snapshot['skills'][string] },
    }
    expect(isUnlocked('strings-pizz', skilled)).toBe(true)
    expect(isUnlocked('strings-spic', skilled)).toBe(false)
  })
})
