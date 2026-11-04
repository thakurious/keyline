import { describe, expect, it } from 'vitest'
import { laneSounds, type ReelLane } from '@/engine/film'
import { CAPABILITIES } from './capabilities'
import { BRIGHTNESS, dbToGain, LOUDNESS, mixDb, PAN, ROLE_TARGET } from './mix'

describe('the mix', () => {
  it('knows the loudness of every instrument the engine writes for', () => {
    for (const id of Object.keys(CAPABILITIES)) expect(LOUDNESS[id], id).toBeTypeOf('number')
  })
  it('keeps pans on the stage and brightness limits sensible, for instruments that exist', () => {
    for (const [id, p] of Object.entries(PAN)) {
      expect(CAPABILITIES[id], id).toBeDefined()
      expect(Math.abs(p), id).toBeLessThanOrEqual(1)
    }
    for (const [id, hz] of Object.entries(BRIGHTNESS)) {
      expect(CAPABILITIES[id], id).toBeDefined()
      expect(hz).toBeGreaterThan(3000)
    }
  })
  it('turns the tune up above the pad, whatever the instrument, and never by more than the limits', () => {
    for (const id of Object.keys(CAPABILITIES)) {
      expect(mixDb(id, 'melody') - mixDb(id, 'pad'), id).toBeGreaterThanOrEqual(0)
      expect(Math.abs(mixDb(id, 'pad'))).toBeLessThanOrEqual(15)
    }
    expect(ROLE_TARGET.melody).toBeGreaterThan(ROLE_TARGET.pad)
  })
  it('turns up what is quiet and down what is loud', () => {
    expect(mixDb('timpani', 'hit')).toBeGreaterThan(0)
    expect(mixDb('celesta', 'melody')).toBeLessThan(0)
    expect(dbToGain(6)).toBeCloseTo(2, 1)
  })
})

describe('lane sounds', () => {
  const lane = (role?: ReelLane['role']): ReelLane => ({
    id: 'x',
    label: 'x',
    kind: 'part',
    state: 'generated',
    instrument: 'celesta',
    wanted: 'celesta',
    notes: [{ midi: 84, start: 0, dur: 1, velocity: 70 }],
    tempo: 120,
    role,
  })
  it('mixes a composed lane and leaves a played one as it is', () => {
    const [mixed] = laneSounds([lane('melody')])
    expect(mixed?.gain).toBeLessThan(1)
    expect(mixed?.pan).toBeGreaterThan(0)
    expect(mixed?.lowpass).toBeLessThan(8000)
    const [plain] = laneSounds([lane()])
    expect(plain?.gain).toBeUndefined()
    expect(plain?.pan).toBeUndefined()
  })
})
