import { EMPTY_SNAPSHOT, type Snapshot } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { DEFAULT_STUDIO } from '@/audio/studio'
import { MISSIONS } from '@/content'
import type { MissionStatus } from './campaign'
import { crownGoals, type Goal, nextUp, ratio, skinGoals } from './nextUp'

const statusFor = (current: string, doneIds: string[] = []): MissionStatus[] =>
  MISSIONS.map(
    (mission) =>
      ({
        mission,
        state: mission.id === current ? 'current' : doneIds.includes(mission.id) ? 'complete' : 'locked',
        stars: doneIds.includes(mission.id) ? 2 : 0,
      }) as MissionStatus,
  )

const base = (over: Partial<Parameters<typeof nextUp>[0]> = {}) => ({
  snapshot: EMPTY_SNAPSHOT,
  campaign: statusFor('P.1'),
  goalMinutes: 30,
  today: '2026-11-04',
  studio: DEFAULT_STUDIO,
  ...over,
})

describe('nextUp', () => {
  it('starts a new player on the first mission, as the only goal', () => {
    const goals = nextUp(base())
    expect(goals[0]?.kind).toBe('mission')
    expect(goals[0]?.to.to).toBe('/mission/$missionId')
    expect(goals.every((g) => ratio(g) <= 1)).toBe(true)
  })

  it('puts a goal that is ready to collect first', () => {
    const rich: Snapshot = structuredClone(EMPTY_SNAPSHOT)
    for (const m of MISSIONS.filter((x) => x.kind === 'cue'))
      rich.missions[m.id] = { stars: 3, bestAccuracy: 1, attempts: 1, lastPlayed: '', testedOut: false }
    const goals = nextUp(base({ snapshot: rich }))
    expect(goals[0]?.kind).toBe('studio')
    expect(goals[0]?.ready).toBe(true)
  })

  it('orders the rest by how far along they are, and keeps ties stable', () => {
    const goals = nextUp(base())
    const again = nextUp(base())
    expect(goals.map((g) => g.id)).toEqual(again.map((g) => g.id))
    const rest = goals.filter((g) => !g.ready && g.kind !== 'mission')
    for (let i = 1; i < rest.length; i++) {
      const a = rest[i - 1] as Goal
      const b = rest[i] as Goal
      expect(ratio(a) + 0.2).toBeGreaterThanOrEqual(ratio(b))
    }
  })

  it('never offers a goal that is already done', () => {
    const snap: Snapshot = structuredClone(EMPTY_SNAPSHOT)
    snap.achievements['first-notes'] = '2026-11-01'
    const goals = nextUp(base({ snapshot: snap }))
    expect(goals.some((g) => g.id === 'achievement:first-notes')).toBe(false)
  })

  it('sends a player who needs a chapter to the chapter', () => {
    const campaign = statusFor('x').map((s) =>
      s.mission.id === 'P.1' ? { ...s, state: 'locked' as const, needsChapter: 3 } : s,
    )
    const goals = nextUp(base({ campaign }))
    expect(goals[0]?.to).toEqual({ to: '/theory/$chapterId', params: { chapterId: 'cc.3' } })
  })
})

describe('goals from looks and crowns', () => {
  it('offers a look that is partly earned, and says how far', () => {
    const snap: Snapshot = { ...structuredClone(EMPTY_SNAPSHOT), xp: 400 }
    const goals = skinGoals(snap)
    expect(goals.length).toBeGreaterThan(0)
    expect(goals.every((g) => g.kind === 'skin' && g.progress[0] > 0 && g.progress[0] < g.progress[1])).toBe(
      true,
    )
    expect(skinGoals(EMPTY_SNAPSHOT).every((g) => ratio(g) > 0)).toBe(true)
  })

  it('offers a crown for a skill with most of its keys at silver', () => {
    const snap: Snapshot = structuredClone(EMPTY_SNAPSHOT)
    for (const k of ['C', 'G', 'D', 'A', 'E', 'B', 'F#'])
      snap.skills[`scale.major@${k}`] = { tier: 'silver' } as Snapshot['skills'][string]
    const goals = crownGoals(snap)
    expect(goals[0]?.id).toBe('crown:scale.major')
    expect(goals[0]?.progress).toEqual([7, 12])
  })
})
