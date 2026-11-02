import { EMPTY_SNAPSHOT, type SkillProgress, type Snapshot } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { conceptById, keysFor } from './concepts'
import { ringOf } from './theory/key'
import { mondayOf, WEEKLY_CONCEPTS, WEEKLY_XP, weekDays, weeklyChallenge, weeklyProgress } from './weekly'

const skill = (cleanDays: string[]): SkillProgress => ({
  attempts: 1,
  clean: cleanDays.length,
  cleanDays,
  tempoClean: 0,
  bestTempo: null,
  tier: 'bronze',
  card: null,
  due: null,
  firstReview: null,
  lastReview: null,
  lapses: 0,
  reviews: 1,
})

const knowing = (ids: string[], days = ['2026-10-01']): Snapshot => ({
  ...EMPTY_SNAPSHOT,
  skills: Object.fromEntries(ids.map((id) => [id, skill(days)])),
})

const ALL = knowing(['scale.major@C', 'scale.naturalMinor@Am', 'diatonic.triads@C', 'triad.major@C'])

describe('weeks', () => {
  it('starts on Monday', () => {
    expect(mondayOf('2026-11-02')).toBe('2026-11-02') // a Monday
    expect(mondayOf('2026-11-08')).toBe('2026-11-02') // the Sunday before the next
    expect(mondayOf('2026-11-04')).toBe('2026-11-02')
    expect(mondayOf('2026-11-09')).toBe('2026-11-09')
    expect(mondayOf('2027-01-01')).toBe('2026-12-28')
  })

  it('has seven days', () => {
    expect(weekDays('2026-11-02')).toEqual([
      '2026-11-02',
      '2026-11-03',
      '2026-11-04',
      '2026-11-05',
      '2026-11-06',
      '2026-11-07',
      '2026-11-08',
    ])
  })
})

describe('the weekly challenge', () => {
  it('is nothing until a core concept has been played', () => {
    expect(weeklyChallenge('2026-11-02', EMPTY_SNAPSHOT, 1)).toBeUndefined()
    expect(weeklyChallenge('2026-11-02', knowing(['geo.findNotes']), 1)).toBeUndefined()
  })

  it('is the same for the same week, and a concept the player knows', () => {
    const a = weeklyChallenge('2026-11-02', ALL, 2)
    expect(a).toEqual(weeklyChallenge('2026-11-02', ALL, 2))
    expect(WEEKLY_CONCEPTS).toContain(a?.concept)
    expect(
      knowing(['scale.major@C']) && weeklyChallenge('2026-11-02', knowing(['scale.major@C']), 1)?.concept,
    ).toBe('scale.major')
  })

  it('covers one open ring, and only its keys', () => {
    for (let n = 0; n < 40; n++) {
      const week = new Date(Date.UTC(2026, 0, 5 + 7 * n)).toISOString().slice(0, 10)
      const c = weeklyChallenge(week, ALL, 2)
      expect(c, week).toBeDefined()
      if (!c) continue
      expect(c.ring === null || c.ring <= 2, week).toBe(true)
      expect(c.keys.length).toBeGreaterThan(0)
      const concept = conceptById(c.concept)
      for (const k of c.keys) {
        expect(concept && keysFor(concept).includes(k)).toBe(true)
        expect(c.ring === null || ringOf(k) === c.ring).toBe(true)
      }
    }
  })

  it('rotates through the concepts and, with every ring open, ends a cycle on the whole circle', () => {
    const weeks = Array.from({ length: 80 }, (_, n) =>
      new Date(Date.UTC(2026, 0, 5 + 7 * n)).toISOString().slice(0, 10),
    )
    const all = weeks.map((w) => weeklyChallenge(w, ALL, 4))
    expect(new Set(all.map((c) => c?.concept)).size).toBeGreaterThan(2)
    expect(all.some((c) => c?.ring === null)).toBe(true)
    expect(all.some((c) => c?.ring === 3)).toBe(true)
    expect(weeks.map((w) => weeklyChallenge(w, ALL, 1)).every((c) => c?.ring === 1)).toBe(true)
    // The circle is worth more than a ring.
    expect(all.find((c) => c?.ring === null)?.xp).toBe(WEEKLY_XP.circle)
    expect(all.find((c) => c?.ring === 1)?.xp).toBe(WEEKLY_XP.ring)
  })

  it('counts a key once it has been played clean this week, and not before', () => {
    const week = '2026-11-02'
    const challenge = weeklyChallenge(week, knowing(['scale.major@C']), 1)
    if (!challenge) throw new Error('no challenge')
    expect(challenge.keys).toEqual(['C', 'G', 'F'])
    const snap = (days: Record<string, string[]>): Snapshot => ({
      ...EMPTY_SNAPSHOT,
      skills: Object.fromEntries(Object.entries(days).map(([id, d]) => [id, skill(d)])),
    })
    expect(weeklyProgress(snap({ 'scale.major@C': ['2026-11-01'] }), challenge).done).toEqual([])
    expect(weeklyProgress(snap({ 'scale.major@C': ['2026-11-01', '2026-11-08'] }), challenge).done).toEqual([
      'C',
    ])
    expect(weeklyProgress(snap({ 'scale.major@G': ['2026-11-09'] }), challenge).done).toEqual([])
    const full = snap({
      'scale.major@C': ['2026-11-03'],
      'scale.major@G': ['2026-11-04'],
      'scale.major@F': ['2026-11-05'],
    })
    expect(weeklyProgress(full, challenge)).toMatchObject({ complete: true, claimed: false, remaining: [] })
    expect(weeklyProgress({ ...full, counters: { 'weekly:2026-11-02': 1 } }, challenge).claimed).toBe(true)
  })
})
