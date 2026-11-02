import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS, newlyEarned } from './achievements'
import { type DayStats, EMPTY_SNAPSHOT, type SkillProgress } from './progress'
import { addDays, computeStreak, earnedTier, levelFor, maxTier, rankFor, sessionXp } from './rules'

const skill = (over: Partial<SkillProgress>): SkillProgress => ({
  attempts: 1,
  clean: 0,
  cleanDays: [],
  tempoClean: 0,
  bestTempo: null,
  tier: null,
  card: null,
  due: null,
  firstReview: null,
  lastReview: null,
  lapses: 0,
  reviews: 0,
  ...over,
})

describe('tiers', () => {
  it('climbs from bronze to platinum on the evidence', () => {
    expect(earnedTier(skill({}))).toBeNull()
    expect(earnedTier(skill({ clean: 1, cleanDays: ['2026-10-01'] }))).toBe('bronze')
    expect(earnedTier(skill({ clean: 3, cleanDays: ['2026-10-01', '2026-10-02', '2026-10-04'] }))).toBe(
      'silver',
    )
    expect(earnedTier(skill({ clean: 3, cleanDays: ['2026-10-01'], tempoClean: 2 }))).toBe('gold')
    expect(
      earnedTier(
        skill({ clean: 5, firstReview: '2026-09-01', lastReview: '2026-10-05', reviews: 6, lapses: 0 }),
      ),
    ).toBe('platinum')
  })

  it('never takes platinum after a lapse', () => {
    expect(
      earnedTier(
        skill({ clean: 5, firstReview: '2026-09-01', lastReview: '2026-10-05', reviews: 6, lapses: 1 }),
      ),
    ).not.toBe('platinum')
  })

  it('never goes down', () => {
    expect(maxTier('gold', 'bronze')).toBe('gold')
    expect(maxTier(null, 'bronze')).toBe('bronze')
  })
})

describe('XP', () => {
  it('rewards accuracy and new material', () => {
    const clean = sessionXp({
      kind: 'learn',
      missionItems: 2,
      starsBefore: 0,
      starsAfter: 3,
      exercises: [
        { accuracy: 1, skillTiersBefore: [null] },
        { accuracy: 1, skillTiersBefore: [null] },
      ],
    })
    const sloppy = sessionXp({
      kind: 'learn',
      missionItems: 2,
      starsBefore: 0,
      starsAfter: 1,
      exercises: [
        { accuracy: 0.9, skillTiersBefore: [null] },
        { accuracy: 0.9, skillTiersBefore: [null] },
      ],
    })
    expect(clean).toBe(120 + 3 * 40)
    expect(sloppy).toBeLessThan(clean)
  })

  it('pays little for repeating mastered skills', () => {
    const fresh = sessionXp({
      kind: 'drill',
      missionItems: 1,
      starsBefore: 3,
      starsAfter: 3,
      exercises: [{ accuracy: 1, skillTiersBefore: [null] }],
    })
    const mastered = sessionXp({
      kind: 'drill',
      missionItems: 1,
      starsBefore: 3,
      starsAfter: 3,
      exercises: [{ accuracy: 1, skillTiersBefore: ['gold'] }],
    })
    expect(mastered).toBe(Math.round(fresh / 10))
  })

  it('halves Prove it', () => {
    const full = sessionXp({
      kind: 'learn',
      missionItems: 2,
      starsBefore: 0,
      starsAfter: 2,
      exercises: [{ accuracy: 1, skillTiersBefore: [null] }],
    })
    const proved = sessionXp({
      kind: 'learn',
      missionItems: 2,
      proveIt: true,
      starsBefore: 0,
      starsAfter: 2,
      exercises: [{ accuracy: 1, skillTiersBefore: [null] }],
    })
    expect(proved).toBe(Math.round(full / 2))
  })

  it('has levels and ranks', () => {
    expect(levelFor(0)).toEqual({ level: 1, current: 0, next: 50 })
    expect(levelFor(8450).level).toBe(14)
    expect(rankFor(0).rank).toBe('Listener')
    expect(rankFor(4500)).toEqual({ rank: 'Arranger', next: 'Orchestrator', nextXp: 10000 })
  })
})

describe('streaks', () => {
  const day = (minutes: number): DayStats => ({
    minutes,
    newMinutes: 0,
    hits: 0,
    notes: 0,
    sessions: 1,
    cleanNotes: 0,
  })
  const run = (start: string, minutes: number[]) =>
    Object.fromEntries(minutes.map((m, i) => [addDays(start, i), day(m)]))

  it('counts days that reached the goal', () => {
    const days = run('2026-10-20', [30, 35, 40])
    expect(computeStreak(days, 30, '2026-10-22').days).toBe(3)
  })

  it('does not break on a today that isn’t finished yet', () => {
    const days = run('2026-10-20', [30, 35, 10])
    const s = computeStreak(days, 30, '2026-10-22')
    expect(s.days).toBe(2)
    expect(s.todayDone).toBe(false)
  })

  it('breaks on a missed day without a freeze', () => {
    expect(computeStreak(run('2026-10-20', [30, 0, 30]), 30, '2026-10-22').days).toBe(1)
  })

  it('earns a freeze after seven days and spends it on a missed day', () => {
    const days = run('2026-10-01', [30, 30, 30, 30, 30, 30, 30, 0, 30])
    const s = computeStreak(days, 30, '2026-10-09')
    expect(s.days).toBe(8)
    expect(s.freezes).toBe(0)
    expect(s.best).toBe(8)
  })

  it('lays out the current week from Monday', () => {
    // 2026-10-28 is a Wednesday.
    const s = computeStreak(run('2026-10-26', [30, 30, 5]), 30, '2026-10-28')
    expect(s.week).toEqual(['done', 'done', 'today', null, null, null, null])
  })
})

describe('achievements', () => {
  it('has unique ids', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length)
  })

  it('awards the first mission once', () => {
    const snapshot = {
      ...EMPTY_SNAPSHOT,
      missions: { '1.1': { stars: 3, bestAccuracy: 1, attempts: 1, lastPlayed: '', testedOut: false } },
    }
    const ctx = { snapshot, goalMinutes: 30, today: '2026-10-31' }
    expect(newlyEarned(ctx)).toEqual(expect.arrayContaining(['first-notes', 'clean-sheet']))
    const after = { ...snapshot, achievements: { 'first-notes': 'x', 'clean-sheet': 'x' } }
    expect(newlyEarned({ ...ctx, snapshot: after })).toEqual([])
  })
})
