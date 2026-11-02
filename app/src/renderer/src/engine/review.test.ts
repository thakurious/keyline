import { EMPTY_SNAPSHOT, type SkillProgress, type Snapshot } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { dailyTasks } from './daily'
import { generate } from './generators'
import { dueSkills, skillLabel, specForSkill } from './review'

const skill = (over: Partial<SkillProgress> = {}): SkillProgress => ({
  attempts: 2,
  clean: 2,
  cleanDays: ['2026-10-30'],
  tempoClean: 0,
  bestTempo: null,
  tier: 'bronze',
  card: null,
  due: '2026-10-30T10:00:00.000Z',
  firstReview: null,
  lastReview: null,
  lapses: 0,
  reviews: 1,
  ...over,
})

describe('specForSkill', () => {
  it('turns every kind of skill id back into an exercise that trains it', () => {
    const ids = [
      'scale.major@D',
      'diatonic.triads@G',
      'inversions.triads@C',
      'triad.minor.inv1@D',
      'chord.maj7@F',
      'progression.I-IV-V-I@G',
      'progression.i-♭VI-♭III-♭VII@Em',
      'voiceLeading@C',
      'fivefinger@G',
      'interval.M3',
      'touch.velocity',
      'geo.findNotes',
      'ear.echo@Am',
    ]
    for (const id of ids) {
      const spec = specForSkill(id)
      expect(spec, id).toBeDefined()
      const ex = generate(spec as NonNullable<typeof spec>)
      expect(
        ex.skills.includes(id) || ex.skills.some((s) => id.startsWith(s.split('@')[0] ?? '')),
        `${id} → ${ex.skills}`,
      ).toBe(true)
    }
  })

  it('names skills for people', () => {
    expect(skillLabel('triad.minor.inv1@D')).toBe('D minor, first inversion')
    expect(skillLabel('scale.major@Eb')).toBe('The major scale in E♭ major')
    expect(skillLabel('progression.I-vi-IV-V@D')).toBe('I–vi–IV–V in D major')
  })
})

describe('dueSkills', () => {
  it('lists skills that are due, soonest first', () => {
    const snapshot: Snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: {
        'scale.major@C': skill({ due: '2026-10-29T00:00:00.000Z' }),
        'scale.major@G': skill({ due: '2026-10-28T00:00:00.000Z' }),
        'scale.major@F': skill({ due: '2026-11-20T00:00:00.000Z' }),
      },
    }
    expect(dueSkills(snapshot, new Date('2026-10-31'))).toEqual(['scale.major@G', 'scale.major@C'])
  })
})

describe('dailyTasks', () => {
  const open = ['C', 'G', 'F', 'Am', 'Em', 'Dm']

  it('gives a new player a warm-up', () => {
    const tasks = dailyTasks(EMPTY_SNAPSHOT, '2026-10-31', open)
    expect(tasks.map((t) => t.id)).toEqual(['warm-notes', 'warm-touch'])
  })

  it('builds review, frontier and weak-spot tasks from progress', () => {
    const snapshot: Snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: {
        'scale.major@C': skill(),
        'diatonic.triads@C': skill({ due: '2026-12-01T00:00:00.000Z', attempts: 5, clean: 2 }),
      },
    }
    const tasks = dailyTasks(snapshot, '2026-10-31', open, new Date('2026-10-31'))
    expect(tasks.map((t) => t.kind)).toEqual(['review', 'frontier', 'weak'])
    expect(tasks[0]?.skills).toEqual(['scale.major@C'])
    expect(open.some((k) => tasks[1]?.skills[0]?.endsWith(`@${k}`))).toBe(true)
    expect(tasks[1]?.skills[0]).not.toMatch(/@C$/)
    expect(tasks[2]?.skills).toEqual(['diatonic.triads@C'])
  })

  it('picks the same tasks all day', () => {
    const snapshot: Snapshot = { ...EMPTY_SNAPSHOT, skills: { 'scale.major@C': skill({ due: null }) } }
    expect(dailyTasks(snapshot, '2026-10-31', open)).toEqual(dailyTasks(snapshot, '2026-10-31', open))
  })
})
