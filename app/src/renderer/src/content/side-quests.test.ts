import { SWEEPS } from '@shared/quests'
import { describe, expect, it } from 'vitest'
import { unlockRule } from '@/engine/campaign'
import { conceptById, keysFor, skillId } from '@/engine/concepts'
import { fitsRange } from '@/engine/exercise'
import { generate } from '@/engine/generators'
import { keysToPlay, questSession, questStatus, sweepKeys } from '@/engine/quests'
import { ringOf } from '@/engine/theory/key'
import type { ProgressView, Tier } from '@/engine/unlock'
import { COURSE, MISSIONS, QUEST_LINES, QUESTS } from './index'

const KEYS25: [number, number] = [48, 72]

function viewWith(tiers: Record<string, Tier>, ringOpen: (n: number) => boolean = () => true): ProgressView {
  return {
    missionStars: () => 0,
    skillTier: (id) => tiers[id],
    skillIds: () => Object.keys(tiers),
    chapterKnown: () => true,
    ringOpen,
    keyCount: 25,
    calibrated: true,
    timingChecked: false,
  }
}

describe('side quest content', () => {
  it('has unique ids that never collide with a mission', () => {
    const ids = QUESTS.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids)
      expect(
        MISSIONS.some((m) => m.id === id),
        id,
      ).toBe(false)
  })

  it('keeps side quests out of the campaign and out of every mission rule', () => {
    const questIds = new Set(QUESTS.map((q) => q.id))
    for (const act of COURSE) for (const m of act.missions) expect(questIds.has(m.id), m.id).toBe(false)
    for (const m of MISSIONS) {
      const rule = JSON.stringify(unlockRule(m, COURSE))
      for (const id of questIds) expect(rule.includes(`"${id}"`), `${m.id} waits on ${id}`).toBe(false)
    }
  })

  it('has a quest for every circle sweep, and only those', () => {
    const sweeps = QUEST_LINES.find((l) => l.id === 'sweeps')?.quests ?? []
    expect(sweeps.map((q) => q.id)).toEqual(SWEEPS.map((s) => `S.${s.id}`))
  })

  for (const quest of QUESTS) {
    describe(`${quest.id} ${quest.title}`, () => {
      const { concept, keys } = quest.goal
      const c = conceptById(concept)

      it('has a teacher-voice introduction', () => {
        expect(quest.intro.length).toBeGreaterThan(0)
        for (const p of quest.intro) expect(p.length).toBeGreaterThan(80)
      })

      it('sweeps a real concept across exactly the keys it has', () => {
        expect(c).toBeDefined()
        expect(c && keysFor(c).length).toBe(keys)
        expect(sweepKeys(concept, keys)).toHaveLength(keys)
        expect(new Set(sweepKeys(concept, keys)).size).toBe(keys)
      })

      it('trains the skill of every key, on a 25-key keyboard', () => {
        if (!c) return
        for (const key of sweepKeys(concept, keys)) {
          const ex = generate(c.spec(key), { range: KEYS25, seed: 5 })
          expect(ex.skills, key).toContain(skillId(c, key))
          expect(fitsRange(ex.targets, KEYS25), key).toBe(true)
          expect(ex.octaveHint, key).toBe(0)
        }
      })

      it('opens on a skill the campaign already teaches in enough keys', () => {
        const rule = quest.unlock
        expect('skill' in rule).toBe(true)
        if (!('skill' in rule)) return
        expect(rule.skill).toBe(concept)
        const played = new Set<string>()
        for (const m of MISSIONS) {
          if (!m.concepts.includes(concept)) continue
          for (const item of m.items) {
            const ex = generate(item.spec, { range: KEYS25, seed: 5 })
            for (const s of ex.skills) if (s.startsWith(`${concept}@`)) played.add(s)
          }
        }
        expect(played.size, concept).toBeGreaterThanOrEqual(rule.keys ?? 1)
      })
    })
  }
})

describe('quest status and sessions', () => {
  const quest = QUESTS.find((q) => q.id === 'S.major-scale')
  if (!quest) throw new Error('missing S.major-scale')
  const all = sweepKeys('scale.major', 12).map((k) => `scale.major@${k}`)
  const tiersFor = (tier: Tier, skills = all) => Object.fromEntries(skills.map((s) => [s, tier]))

  it('is locked until the concept is bronze in three keys', () => {
    const locked = questStatus(quest, viewWith(tiersFor('bronze', all.slice(0, 2))))
    expect(locked.locked).toBe(true)
    expect(locked.lockedBecause).toBe('Needs scale.major at bronze in 3 keys')
    expect(questStatus(quest, viewWith(tiersFor('bronze', all.slice(0, 3)))).locked).toBe(false)
  })

  it('walks the circle of fifths', () => {
    expect(sweepKeys('scale.major', 12).slice(0, 4)).toEqual(['C', 'G', 'D', 'A'])
    expect(sweepKeys('diatonic.triads', 24).slice(0, 4)).toEqual(['C', 'Am', 'G', 'Em'])
  })

  it('advances one stage at a time', () => {
    expect(questStatus(quest, viewWith(tiersFor('bronze', all.slice(0, 3)))).next).toBe('bronze')
    const bronze = questStatus(quest, viewWith(tiersFor('bronze')))
    expect([bronze.stage, bronze.next]).toEqual(['bronze', 'silver'])
    const mixed = questStatus(quest, viewWith({ ...tiersFor('silver'), [all[3] as string]: 'bronze' }))
    expect([mixed.stage, mixed.next]).toEqual(['bronze', 'silver'])
    expect(keysToPlay(mixed).map((k) => k.skill)).toEqual([all[3]])
    const gold = questStatus(quest, viewWith(tiersFor('gold')))
    expect([gold.stage, gold.next]).toEqual(['gold', null])
    expect(questSession(gold)).toBeUndefined()
  })

  it('plays six keys at a time, only in open rings, and skips keys already at the stage', () => {
    const fresh = questStatus(
      quest,
      viewWith(tiersFor('bronze', all.slice(0, 1) /* C */), (n) => n <= 3),
    )
    expect(fresh.locked).toBe(true)
    const started = viewWith(
      Object.fromEntries(['C', 'G', 'F'].map((k) => [`scale.major@${k}`, 'bronze' as Tier])),
      (n) => n <= 3,
    )
    const status = questStatus(quest, started)
    const session = questSession(status)
    expect(session?.items).toHaveLength(6)
    expect(session?.kind).toBe('practice')
    expect(session?.allowTempo).toBe(true)
    const played = keysToPlay(status).map((k) => k.key)
    expect(played).toHaveLength(6)
    expect(played.every((k) => ringOf(k) <= 3)).toBe(true)
    expect(played).not.toContain('C')
  })

  it('has nothing to play when the open keys are done and the rest are still closed', () => {
    const done = Object.fromEntries(
      sweepKeys('scale.major', 12)
        .filter((k) => ringOf(k) <= 2)
        .map((k) => [`scale.major@${k}`, 'bronze' as Tier]),
    )
    const status = questStatus(
      quest,
      viewWith(done, (n) => n <= 2),
    )
    expect(status.stage).toBeNull()
    expect(keysToPlay(status)).toEqual([])
    expect(questSession(status)).toBeUndefined()
  })
})
