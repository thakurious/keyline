import {
  CHORD_SETS,
  CHORD_SWEEPS,
  EAR_LADDERS,
  HARMONY_SETS,
  HARMONY_SWEEPS,
  MODE_SWEEPS,
  MODE_WHEEL,
  SCALE_SWEEPS,
  SWEEPS,
  TRIALS,
  TUNE_SWEEPS,
} from '@shared/quests'
import { describe, expect, it } from 'vitest'
import { unlockRule } from '@/engine/campaign'
import { conceptById, keysFor } from '@/engine/concepts'
import { fitsRange } from '@/engine/exercise'
import { generate } from '@/engine/generators'
import { firstStepsSession, keysToPlay, questSession, questStatus, sweepKeys } from '@/engine/quests'
import { skillLabel, specForSkill } from '@/engine/review'
import { ringOf } from '@/engine/theory/key'
import type { ProgressView, Tier } from '@/engine/unlock'
import { COURSE, MISSIONS, QUEST_LINES, QUESTS } from './index'
import { TUNES } from './melodies'
import { chapterHead } from './theory'

const KEYS25: [number, number] = [48, 72]

function viewWith(
  tiers: Record<string, Tier>,
  ringOpen: (n: number) => boolean = () => true,
  tempos: Record<string, number> = {},
): ProgressView {
  return {
    skillTempo: (id) => tempos[id],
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

  it('has a quest for every rare mode, and the mode wheel', () => {
    const modes = QUEST_LINES.find((l) => l.id === 'modes')?.quests ?? []
    expect(modes.map((q) => q.id)).toEqual([...MODE_SWEEPS.map((m) => `R.${m.id}`), 'R.wheel'])
  })

  it('has a quest for every other scale, in the order the spec lists them', () => {
    const scales = QUEST_LINES.find((l) => l.id === 'scales')?.quests ?? []
    expect(scales.map((q) => q.id)).toEqual(SCALE_SWEEPS.map((s) => `O.${s.id}`))
    expect(scales.every((q) => q.firstSteps?.length)).toBe(true)
  })

  it('has a quest for every chord sweep and chord family', () => {
    const chords = QUEST_LINES.find((l) => l.id === 'chords')?.quests ?? []
    expect(chords.map((q) => q.id)).toEqual([
      ...CHORD_SWEEPS.map((s) => `C.${s.id}`),
      ...CHORD_SETS.map((s) => `C.${s.id}`),
    ])
    expect(chords.every((q) => q.firstSteps?.length)).toBe(true)
  })

  it('writes the chips of a chord family the way a chart would', () => {
    const labels = (id: string) => {
      const quest = QUESTS.find((q) => q.id === id)
      return quest ? questStatus(quest, viewWith({})).keys.map((k) => k.label) : []
    }
    expect(labels('C.ninths')).toEqual(['Cmaj9', 'Fmaj9', 'Gmaj9', 'C9', 'F9', 'G9', 'Cm9', 'Fm9', 'Gm9'])
    expect(labels('C.altered').slice(0, 3)).toEqual(['C7♭9', 'F7♭9', 'G7♭9'])
    expect(labels('C.polychords').slice(0, 3)).toEqual(['D|C', 'G|F', 'A|G'])
  })

  it('has a quest for every harmony-lab sweep and set, opening after what they build on', () => {
    const lab = QUEST_LINES.find((l) => l.id === 'lab')?.quests ?? []
    expect(lab.map((q) => q.id)).toEqual([
      ...HARMONY_SWEEPS.map((s) => `H.${s.id}`),
      ...HARMONY_SETS.map((s) => `H.${s.id}`),
    ])
    expect(lab.find((q) => q.id === 'H.secondary-dominants')?.unlock).toEqual({ mission: 'D.3' })
    expect(lab.every((q) => q.firstSteps?.length)).toBe(true)
  })

  it('plays every modulation as written, ending in the new key', () => {
    const quest = QUESTS.find((q) => q.id === 'H.modulation')
    const skills = quest ? questStatus(quest, viewWith({})).keys : []
    expect(skills.map((k) => k.label)).toEqual(['To G', 'To F', 'To A minor', 'To C minor', 'Up to D'])
    const finalSymbols = skills.map((k) => {
      const spec = specForSkill(k.skill)
      const ex = spec && generate(spec, { range: KEYS25, seed: 5 })
      return ex?.targets.at(-1)?.chord?.symbol.split('/')[0]
    })
    expect(finalSymbols).toEqual(['G', 'F', 'Am', 'Cm', 'D'])
  })

  it('has an ear ladder for intervals, chords, progressions and dictation, played with the notes hidden', () => {
    const ear = QUEST_LINES.find((l) => l.id === 'ear')?.quests ?? []
    expect(ear.map((q) => q.id)).toEqual(EAR_LADDERS.map((l) => `E.${l.id}`))
    for (const quest of ear) {
      expect(quest.goal.kind).toBe('set')
      for (const k of questStatus(quest, viewWith({})).keys) {
        const spec = specForSkill(k.skill)
        expect(spec && generate(spec, { range: KEYS25, seed: 3 }).hidden, k.skill).toBe(true)
      }
      for (const item of quest.firstSteps ?? [])
        expect(generate(item.spec, { range: KEYS25, seed: 3 }).hidden, item.instruction).toBe(true)
    }
  })

  it('names the rungs of the ladders in plain words', () => {
    expect(skillLabel('ear.interval.M3')).toBe('Hearing a major 3rd')
    expect(skillLabel('ear.chord.dim7')).toBe('Hearing a diminished seventh chord')
    expect(skillLabel('ear.progression.I-V-vi-IV@C')).toBe('Hearing I–V–vi–IV in C major')
    expect(skillLabel('ear.dictation.5@G')).toBe('Writing down five notes in G major')
  })

  it('opens rare modes after Dorian (4.8), and the wheel once the three modes are met', () => {
    const modes = QUEST_LINES.find((l) => l.id === 'modes')?.quests ?? []
    for (const q of modes.filter((m) => m.id !== 'R.wheel')) expect(q.unlock).toEqual({ mission: '4.8' })
    const wheel = modes.find((m) => m.id === 'R.wheel')
    const bronze = Object.fromEntries(MODE_SWEEPS.map((m) => [`${m.concept}@X`, 'bronze' as Tier]))
    expect(wheel && questStatus(wheel, viewWith({})).locked).toBe(true)
    expect(wheel && questStatus(wheel, viewWith(bronze)).locked).toBe(false)
  })

  for (const quest of QUESTS) {
    describe(`${quest.id} ${quest.title}`, () => {
      const { goal } = quest

      it('has a teacher-voice introduction', () => {
        expect(quest.intro.length).toBeGreaterThan(0)
        for (const p of quest.intro) expect(p.length).toBeGreaterThan(80)
      })

      it('has a real, trainable skill behind every chip, on a 25-key keyboard', () => {
        const entries = questStatus(quest, viewWith({})).keys
        if (goal.kind === 'sweep') {
          const c = conceptById(goal.concept)
          expect(c).toBeDefined()
          expect(c && keysFor(c).length).toBe(goal.keys)
          expect(entries).toHaveLength(goal.keys)
        } else if (goal.kind === 'trial') expect(entries).toHaveLength(goal.rungs.length)
        else expect(entries).toHaveLength(goal.skills.length)
        // Every rung of a trial is the same skill; elsewhere each chip is its own.
        if (goal.kind !== 'trial') expect(new Set(entries.map((e) => e.skill)).size).toBe(entries.length)
        for (const e of entries) {
          const spec = specForSkill(e.skill)
          expect(spec, e.skill).toBeDefined()
          if (!spec) continue
          const ex = generate(spec, { range: KEYS25, seed: 5 })
          expect(ex.skills, e.skill).toContain(e.skill)
          expect(fitsRange(ex.targets, KEYS25), e.skill).toBe(true)
          expect(ex.octaveHint, e.skill).toBe(0)
        }
      })

      it('has first steps that fit a 25-key keyboard, in teacher voice', () => {
        for (const item of quest.firstSteps ?? []) {
          expect(item.instruction.length).toBeGreaterThan(30)
          const ex = generate(item.spec, { range: KEYS25, seed: 5 })
          expect(fitsRange(ex.targets, KEYS25), item.instruction).toBe(true)
          expect(ex.octaveHint).toBe(0)
        }
      })

      it('opens on something the campaign teaches, in enough keys', () => {
        const rule = quest.unlock
        if ('mission' in rule) {
          expect(
            MISSIONS.some((m) => m.id === rule.mission),
            rule.mission,
          ).toBe(true)
          return
        }
        if ('all' in rule) {
          for (const r of rule.all) expect('skill' in r, JSON.stringify(r)).toBe(true)
          return
        }
        expect('skill' in rule).toBe(true)
        if (!('skill' in rule)) return
        expect(conceptById(rule.skill), rule.skill).toBeDefined()
        // A sweep opens on its own concept as the campaign teaches it; another quest's first steps count when the
        // rule asks for a different concept (Phrygian dominant opens on harmonic minor, met in its first steps).
        const own = goal.kind === 'sweep' && rule.skill === goal.concept
        const specs = [
          ...MISSIONS.filter((m) => m.concepts.includes(rule.skill)).flatMap((m) =>
            m.items.map((i) => i.spec),
          ),
          ...(own ? [] : QUESTS.flatMap((q) => q.firstSteps ?? []).map((i) => i.spec)),
        ]
        const played = new Set<string>()
        for (const spec of specs) {
          const ex = generate(spec, { range: KEYS25, seed: 5 })
          for (const s of ex.skills) if (s.startsWith(`${rule.skill}@`)) played.add(s)
        }
        expect(played.size, rule.skill).toBeGreaterThanOrEqual(rule.keys ?? 1)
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

describe('theory behind the harmony lab', () => {
  it('points every harmony-lab quest at Deep Theory chapters that exist', () => {
    const lab = QUEST_LINES.find((l) => l.id === 'lab')?.quests ?? []
    for (const q of lab) {
      expect(q.theory?.length, q.id).toBeGreaterThan(0)
      for (const id of q.theory ?? []) expect(chapterHead(id), `${q.id} → ${id}`).toBeDefined()
    }
  })
})

describe('the mode wheel', () => {
  const wheel = QUESTS.find((q) => q.id === 'R.wheel')
  if (!wheel) throw new Error('missing R.wheel')
  const open = viewWith({
    'scale.phrygian@Em': 'bronze',
    'scale.mixolydian@G': 'bronze',
    'scale.locrian@Bm': 'bronze',
  })

  it('is the seven modes of the white keys, each starting on its own note', () => {
    const status = questStatus(wheel, open)
    expect(status.keys.map((k) => k.skill)).toEqual(MODE_WHEEL)
    expect(status.keys.map((k) => k.label[0])).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B'])
    expect([status.stage, status.next]).toEqual([null, 'bronze'])
  })

  it('reaches a stage only when all seven have', () => {
    const six = Object.fromEntries(MODE_WHEEL.slice(1).map((id) => [id, 'silver' as Tier]))
    expect(questStatus(wheel, viewWith(six)).stage).toBeNull()
    const all = Object.fromEntries(MODE_WHEEL.map((id) => [id, 'silver' as Tier]))
    expect(questStatus(wheel, viewWith(all)).stage).toBe('silver')
  })

  it('plays one exercise per mode still short of the stage', () => {
    const some = Object.fromEntries(MODE_WHEEL.slice(0, 3).map((id) => [id, 'bronze' as Tier]))
    const session = questSession(
      questStatus(
        wheel,
        viewWith({ ...Object.fromEntries(open.skillIds().map((id) => [id, 'bronze' as Tier])), ...some }),
      ),
    )
    expect(session?.items.length).toBeGreaterThan(0)
    expect(session?.items[0]?.instruction).toContain('Play each one')
  })
})

describe('first steps', () => {
  it("start a wait-mode practice session of the quest's own items", () => {
    const phrygian = QUESTS.find((q) => q.id === 'R.phrygian')
    const session = phrygian && firstStepsSession(phrygian)
    expect(session?.items).toHaveLength(phrygian?.firstSteps?.length ?? -1)
    expect(session?.mode).toBe('wait')
    expect(session?.kind).toBe('practice')
    const sweep = QUESTS.find((q) => q.id === 'S.major-scale')
    expect(sweep && firstStepsSession(sweep)).toBeUndefined()
  })
})

describe('tempo trials', () => {
  const trials = QUEST_LINES.find((l) => l.id === 'trials')?.quests ?? []
  const major = trials.find((q) => q.id === 'T.major-scale')
  if (!major) throw new Error('missing T.major-scale')
  const open = { 'scale.major@C': 'bronze' as Tier }

  it('has a trial for each core skill, opening on that skill at bronze', () => {
    expect(trials.map((q) => q.id)).toEqual(TRIALS.map((t) => `T.${t.id}`))
    for (const q of trials) {
      expect('skill' in q.unlock && q.unlock.tier).toBe('bronze')
      for (const p of q.intro) expect(p.length).toBeGreaterThan(80)
    }
    expect(questStatus(major, viewWith({})).locked).toBe(true)
    expect(questStatus(major, viewWith(open)).locked).toBe(false)
  })

  it('reads the ladder from the best clean tempo', () => {
    const at = (bpm?: number) =>
      questStatus(major, viewWith(open, undefined, bpm ? { 'scale.major@C': bpm } : {}))
    expect(at().keys.map((k) => k.tier)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ])
    expect([at().stage, at().next]).toEqual([null, 'bronze'])
    // 80 BPM clears two of the six rungs: a third of the way.
    expect(
      at(80)
        .keys.filter((k) => k.tier)
        .map((k) => k.label),
    ).toEqual(['60 BPM', '80 BPM'])
    expect([at(80).stage, at(80).next]).toEqual(['bronze', 'silver'])
    expect(at(120).stage).toBe('silver')
    expect(at(160).stage).toBe('gold')
    expect(at(160).next).toBeNull()
    // A tempo between rungs counts for the rung below it.
    expect(at(95).keys.filter((k) => k.tier)).toHaveLength(2)
  })

  it('plays the next uncleared rung twice, in tempo mode at that tempo', () => {
    const status = questStatus(major, viewWith(open, undefined, { 'scale.major@C': 80 }))
    expect(keysToPlay(status).map((k) => k.label)).toEqual(['100 BPM', '120 BPM', '140 BPM', '160 BPM'])
    const session = questSession(status)
    expect(session?.items).toHaveLength(2)
    expect(session?.items.every((i) => i.mode === 'tempo' && i.tempo === 100)).toBe(true)
    expect(session?.items[0]?.instruction).toContain('100 BPM')
    expect(session?.kind).toBe('practice')
    const done = questStatus(major, viewWith(open, undefined, { 'scale.major@C': 160 }))
    expect(questSession(done)).toBeUndefined()
  })

  it('has trials that play at their top tempo on a 25-key keyboard', () => {
    for (const t of TRIALS) {
      const spec = specForSkill(t.skill)
      const ex = spec && generate(spec, { range: KEYS25, seed: 2 })
      expect(ex?.skills, t.skill).toContain(t.skill)
      expect(ex && fitsRange(ex.targets, KEYS25), t.skill).toBe(true)
    }
  })
})

describe('the melody library', () => {
  const beats = (tokens: string) =>
    tokens
      .split(/\s+/)
      .filter((t) => t && t !== '|')
      .reduce((sum, t) => {
        const m = /\/([whqes])(\.?)/.exec(t)
        const base = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 }[m?.[1] as 'w'] ?? 0
        return sum + (m?.[2] ? base * 1.5 : base)
      }, 0)

  it('has a quest for every tune, and a tune for every sweep', () => {
    const library = QUEST_LINES.find((l) => l.id === 'library')?.quests ?? []
    expect(library.map((q) => q.id)).toEqual(TUNE_SWEEPS.map((s) => `M.${s.id}`))
    expect(TUNES.map((t) => t.id)).toEqual(TUNE_SWEEPS.map((s) => s.id))
  })

  for (const tune of TUNES) {
    describe(tune.title, () => {
      it('fills whole bars, with a chord for each', () => {
        const total = beats(tune.tokens)
        expect(total % tune.beatsPerBar, 'whole bars').toBe(0)
        expect(tune.chords).toHaveLength(total / tune.beatsPerBar)
      })

      it('puts every bar line where the beats say, and fits every key without moving the octave', () => {
        const bars = tune.tokens.split('|').map((b) => beats(b))
        // Only the last bar may be short of a whole bar, never the others.
        for (const b of bars.slice(0, -1)) expect(b).toBe(tune.beatsPerBar)
        const c = conceptById(`melody.tune.${tune.id}`)
        for (const key of c ? keysFor(c) : []) {
          const ex = generate(c?.spec(key) as never, { range: KEYS25, seed: 1 })
          expect(fitsRange(ex.targets, KEYS25), `${tune.id} in ${key}`).toBe(true)
          expect(ex.octaveHint, `${tune.id} in ${key}`).toBe(0)
          expect(ex.skills).toContain(`melody.tune.${tune.id}@${key}`)
        }
      })

      it('has a source, a mode and teaching in teacher voice', () => {
        expect(tune.source.length).toBeGreaterThan(8)
        expect(tune.teaches.length).toBeGreaterThan(80)
      })
    })
  }

  it('keeps the degrees of the vault: Ode to Joy and Twinkle are the shapes it prints', () => {
    const degrees = (id: string) =>
      (TUNES.find((t) => t.id === id)?.tokens ?? '')
        .split(/\s+/)
        .filter((t) => t && t !== '|' && !t.startsWith('r'))
        .map((t) => t.split('/')[0])
        .join(' ')
    expect(degrees('ode-to-joy').startsWith('3 3 4 5 5 4 3 2 1 1 2 3 3 2 2')).toBe(true)
    expect(degrees('twinkle').startsWith('1 1 5 5 6 6 5 4 4 3 3 2 2 1')).toBe(true)
    expect(degrees('frere-jacques').startsWith('1 2 3 1 1 2 3 1 3 4 5 3 4 5')).toBe(true)
  })
})
