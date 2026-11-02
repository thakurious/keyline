import { describe, expect, it } from 'vitest'
import { campaignStatus, unlockRule } from '@/engine/campaign'
import { fitsRange, shiftTargets } from '@/engine/exercise'
import { generate } from '@/engine/generators'
import { ringOf } from '@/engine/theory/key'
import type { ProgressView } from '@/engine/unlock'
import { ACTS, COURSE, HARDWARE_BRANCHES, MISSIONS, STYLE_PATHS } from './index'

const KEYS25: [number, number] = [48, 72]

/** The keyboard a mission is checked on: 25 keys, or the size of the hardware branch it needs. */
function rangeFor(mission: { minKeys?: number }): [number, number] {
  if ((mission.minKeys ?? 0) >= 88) return [21, 108]
  if ((mission.minKeys ?? 0) >= 61) return [36, 96]
  if ((mission.minKeys ?? 0) >= 37) return [36, 72]
  return KEYS25
}

function viewWith(stars: Record<string, number>, overrides: Partial<ProgressView> = {}): ProgressView {
  return {
    missionStars: (id) => stars[id] ?? 0,
    skillTier: () => undefined,
    skillIds: () => [],
    chapterKnown: () => true,
    ringOpen: () => true,
    keyCount: 25,
    calibrated: true,
    timingChecked: false,
    ...overrides,
  }
}

describe('campaign content', () => {
  it('has unique mission ids', () => {
    const ids = MISSIONS.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const mission of MISSIONS.filter((m) => m.kind !== 'setup')) {
    describe(`${mission.id} ${mission.title}`, () => {
      const range = rangeFor(mission)
      const exercises = mission.items.map((item) => generate(item.spec, { range, seed: 5 }))

      it('has a teacher-voice intro and an instruction for every exercise', () => {
        expect(mission.intro.length).toBeGreaterThan(0)
        for (const p of mission.intro) expect(p.length).toBeGreaterThan(80)
        for (const item of mission.items) expect(item.instruction.length).toBeGreaterThan(30)
      })

      it('fits every exercise on a 25-key keyboard', () => {
        exercises.forEach((ex, i) => {
          // Orchestration (Act V) writes some music in the register it must sound in, and asks for the octave
          // buttons: at most two presses, and then it must fit. Everything earlier fits as it is.
          const pressed = shiftTargets(ex.targets, -12 * ex.octaveHint)
          expect(fitsRange(pressed, range), `item ${i}: ${ex.title}`).toBe(true)
          if (mission.act === 5) expect(Math.abs(ex.octaveHint), `item ${i}`).toBeLessThanOrEqual(2)
          else expect(ex.octaveHint, `item ${i}`).toBe(0)
        })
      })

      it('plays its home and apply keys', () => {
        const played = new Set(exercises.map((e) => e.keyId).filter(Boolean))
        for (const key of [mission.home, ...(mission.apply ?? [])].filter(Boolean)) {
          // Chord drills are keyed by root; their skill ids carry it instead.
          const inSkills = exercises.some((e) => e.skills.some((s) => s.endsWith(`@${key}`)))
          expect(played.has(key) || inSkills, `${key}`).toBe(true)
        }
      })

      it('only uses keys that are open by the time it unlocks', () => {
        // Style paths open after Cue IV, when every ring is open.
        const rings = mission.act > 100 ? 4 : Math.max(1, mission.act)
        for (const ex of exercises) {
          if (ex.keyId) expect(ringOf(ex.keyId), `${ex.keyId} in ${ex.title}`).toBeLessThanOrEqual(rings)
        }
      })

      it('trains every concept it claims', () => {
        const skills = exercises.flatMap((e) => e.skills)
        for (const concept of mission.concepts) {
          expect(
            skills.some((s) => s === concept || s.startsWith(`${concept}@`) || s.startsWith(`${concept}.`)),
            concept,
          ).toBe(true)
        }
      })

      it('reads a real Crash Course chapter', () => {
        if (mission.reads) expect(mission.reads).toBeGreaterThanOrEqual(1)
        if (mission.reads) expect(mission.reads).toBeLessThanOrEqual(12)
      })
    })
  }

  it('starts Act I after measuring the keyboard, and Act II after Cue I', () => {
    const first = MISSIONS.find((m) => m.id === '1.1')
    const actTwo = MISSIONS.find((m) => m.id === '2.1')
    expect(first && unlockRule(first, ACTS)).toEqual({ all: [{ setup: 'calibrated' }, { chapter: 1 }] })
    expect(actTwo && unlockRule(actTwo, ACTS)).toEqual({ all: [{ mission: '1.C' }, { chapter: 7 }] })
  })

  it('makes a Cue wait for every mission of its Act', () => {
    const cue = MISSIONS.find((m) => m.id === '1.C')
    const rule = cue && unlockRule(cue, ACTS)
    expect(rule && 'all' in rule && rule.all.length).toBe(9)
  })

  const completeAll = (overrides: Partial<ProgressView> = {}) => {
    const stars: Record<string, number> = {}
    for (let round = 0; round < MISSIONS.length; round++) {
      const status = campaignStatus(COURSE, viewWith(stars, overrides))
      const next = status.find((s) => s.state === 'current')
      if (!next) break
      stars[next.mission.id] = 1
    }
    return MISSIONS.filter((m) => m.kind !== 'setup' && !stars[m.id]).map((m) => m.id)
  }

  it('can be completed from start to finish on a 25-key keyboard, leaving only the hardware branches', () => {
    const hardware = MISSIONS.filter((m) => m.minKeys).map((m) => m.id)
    expect(hardware.length).toBeGreaterThan(0)
    expect(completeAll()).toEqual(hardware)
  })

  it('can be completed from start to finish, branches included, on an 88-key keyboard', () => {
    expect(completeAll({ keyCount: 88 })).toEqual([])
  })

  it('opens every style path after Cue IV, and only then', () => {
    const mainUpTo4 = Object.fromEntries(
      ACTS.filter((a) => a.id <= 4)
        .flatMap((a) => a.missions)
        .map((m) => [m.id, 1]),
    )
    const firsts = STYLE_PATHS.map((p) => p.missions[0]?.id)
    const before = campaignStatus(COURSE, viewWith({ ...mainUpTo4, '4.C': 0 }))
    const after = campaignStatus(COURSE, viewWith(mainUpTo4))
    for (const id of firsts) {
      expect(before.find((s) => s.mission.id === id)?.state, id).toBe('locked')
      expect(after.find((s) => s.mission.id === id)?.state, id).not.toBe('locked')
    }
    // The main campaign stays "Up next" while it lasts.
    expect(after.find((s) => s.state === 'current')?.mission.act).toBe(5)
  })

  it('shows the first mission as current once the keyboard is measured, and locked before', () => {
    expect(campaignStatus(ACTS, viewWith({})).find((s) => s.mission.id === '1.1')?.state).toBe('current')
    const before = campaignStatus(ACTS, viewWith({}, { calibrated: false })).find(
      (s) => s.mission.id === '1.1',
    )
    expect(before?.state).toBe('locked')
    expect(before?.lockedBecause).toBe('Measure your keyboard first')
  })

  it('offers "I already know this" when only a chapter is missing', () => {
    const status = campaignStatus(ACTS, viewWith({}, { chapterKnown: () => false }))
    expect(status.find((s) => s.mission.id === '1.1')?.needsChapter).toBe(1)
  })

  it('shows every hardware branch as needing its keys on a smaller keyboard, and opens it on a big enough one', () => {
    const main = Object.fromEntries(
      ACTS.flatMap((a) => a.missions)
        .filter((m) => m.kind !== 'setup')
        .map((m) => [m.id, 1]),
    )
    for (const branch of HARDWARE_BRANCHES) {
      const first = branch.missions[0]
      const need = branch.hardware ?? 0
      expect(need, branch.title).toBeGreaterThan(25)
      const small = campaignStatus(COURSE, viewWith(main, { keyCount: need - 1 })).find(
        (s) => s.mission.id === first?.id,
      )
      expect(small?.state, branch.title).toBe('hardware')
      expect(small?.lockedBecause).toBe(`Needs ${need}+ keys`)
      const big = campaignStatus(COURSE, viewWith(main, { keyCount: need })).find(
        (s) => s.mission.id === first?.id,
      )
      expect(big?.state, branch.title).not.toBe('hardware')
      expect(big?.state, branch.title).not.toBe('locked')
    }
  })

  it('does not open a hardware branch before the keyboard has been measured as too small, or before its mission', () => {
    // With no measurement (keyCount undefined) a branch is not hidden, but it still waits for its mission.
    const before = campaignStatus(COURSE, viewWith({}, { keyCount: 88 })).find((s) => s.mission.id === 'L.1')
    expect(before?.state).toBe('locked')
    expect(before?.lockedBecause).toMatch(/2\.9/)
  })
})
