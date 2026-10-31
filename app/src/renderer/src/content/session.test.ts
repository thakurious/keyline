import { describe, expect, it } from 'vitest'
import { generate } from '@/engine/generators'
import { withGhosts } from '@/stores/session'
import { ACT_1 } from './act1'
import { MISSIONS, missionById } from './index'
import { cueSession, missionSession, warmUpSession } from './session'

const RANGE: [number, number] = [48, 72]

describe('Cues', () => {
  const cues = MISSIONS.filter((m) => m.kind === 'cue')

  it('name every pass and set a tempo for the final take', () => {
    expect(cues.length).toBeGreaterThan(0)
    for (const cue of cues) {
      expect(cue.tempo, cue.id).toBeGreaterThan(0)
      for (const item of cue.items) expect(item.pass?.name, cue.id).toBeTruthy()
    }
  })

  it('play the passes in wait mode with the earlier ones behind, then a final take at tempo', () => {
    const cue = missionById('2.C')
    if (!cue) throw new Error('no Cue II')
    const session = missionSession(cue)
    expect(session.cue?.passes.map((p) => p.name)).toEqual([
      'Bass pass',
      'Harmony pass',
      'Melody pass',
      'Counter-line',
      'Final take',
    ])
    expect(session.items.map((i) => i.ghostsFrom)).toEqual([[], [0], [0, 1], [0, 1, 2], [0, 1, 2]])
    expect(session.items.every((i) => i.accompany)).toBe(true)
    const final = session.items.at(-1)
    expect(final).toMatchObject({ mode: 'tempo', tempo: 72 })
    expect(final?.spec).toEqual(cue.items.at(-1)?.spec)

    const exercises = withGhosts(
      session.items,
      session.items.map((item, i) => generate(item.spec, { range: RANGE, seed: i })),
    )
    expect(exercises[0]?.ghosts).toBeUndefined()
    // The melody pass sees the bass and the violas' chords: four roots and four three-note chords.
    expect(exercises[2]?.ghosts).toHaveLength(4 + 4 * 3)
    expect(exercises[2]?.accompaniment).toEqual(exercises[2]?.ghosts)
    for (const g of exercises.flatMap((e) => e.ghosts ?? [])) {
      expect(g.midi).toBeGreaterThanOrEqual(RANGE[0])
      expect(g.midi).toBeLessThanOrEqual(RANGE[1])
    }
  })

  it('keep the passes the same length, so they line up when played back', () => {
    for (const cue of cues) {
      const ends = cue.items.map((item, i) => {
        const ex = generate(item.spec, { range: RANGE, seed: i })
        return Math.max(...ex.targets.map((t) => t.start + t.dur))
      })
      expect(new Set(ends).size, `${cue.id}: ${ends.join(', ')}`).toBe(1)
    }
  })

  it('Prove it is not offered for a Cue, but asking for it still gives a normal session', () => {
    const cue = missionById('1.C')
    if (!cue) throw new Error('no Cue I')
    expect(missionSession(cue, { proveIt: true }).cue).toBeUndefined()
    expect(cueSession(cue).items).toHaveLength(cue.items.length + 1)
  })
})

describe('the playing warm-up', () => {
  it('checks every main Act I lesson once, and can test out of each', () => {
    const session = warmUpSession()
    const lessons = ACT_1.missions.filter((m) => m.kind !== 'cue' && m.kind !== 'setup' && !m.optional)
    expect(session.testOut).toBe(true)
    expect(session.items.map((i) => i.missionId)).toEqual(lessons.map((m) => m.id))
    for (const [i, item] of session.items.entries()) {
      const ex = generate(item.spec, { range: RANGE, seed: i })
      expect(ex.targets.length, item.missionId).toBeGreaterThan(0)
      expect(item.instruction, item.missionId).toMatch(/^From mission \d\.\d+, /)
    }
  })
})
