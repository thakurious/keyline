import { describe, expect, it } from 'vitest'
import { INSTRUMENTS, instrumentById, nearestSample, samplesFor, velocityGain, zoneFor } from './instruments'

describe('instrument definitions', () => {
  it('has samples for every zone of every instrument', () => {
    for (const inst of INSTRUMENTS) {
      for (const zone of inst.zones)
        expect(samplesFor(zone.folder).length, `${inst.id}/${zone.folder}`).toBeGreaterThanOrEqual(4)
    }
  })

  it('covers the whole piano with Salamander samples every three semitones', () => {
    const piano = samplesFor('piano')
    expect(piano[0]?.midi).toBe(21) // A0
    expect(piano.at(-1)?.midi).toBe(108) // C8
    expect(piano).toHaveLength(30)
  })

  it('splits the strings the way a section does', () => {
    const strings = instrumentById('strings')
    expect(zoneFor(strings, 36).folder).toBe('contrabass')
    expect(zoneFor(strings, 48).folder).toBe('cello')
    expect(zoneFor(strings, 67).folder).toBe('violin')
  })

  it('falls back to the piano for an unknown id', () => {
    expect(instrumentById('kazoo').id).toBe('piano')
  })
})

describe('nearestSample', () => {
  const samples = [{ midi: 57 }, { midi: 60 }, { midi: 63 }]
  it('never re-pitches more than half the gap between samples', () => {
    expect(nearestSample(samples, 61)?.midi).toBe(60)
    expect(nearestSample(samples, 62)?.midi).toBe(63)
    expect(nearestSample(samples, 40)?.midi).toBe(57)
  })
})

describe('velocityGain', () => {
  it('rises with velocity and keeps soft notes audible', () => {
    expect(velocityGain(1)).toBeGreaterThan(0.1)
    expect(velocityGain(64)).toBeLessThan(velocityGain(100))
    expect(velocityGain(127)).toBeCloseTo(1)
  })

  it('plays the celesta and choir from their own recorded packs', () => {
    expect(zoneFor(instrumentById('celesta'), 72).folder).toBe('celesta')
    expect(zoneFor(instrumentById('choir'), 60).folder).toBe('choir')
    expect(samplesFor('celesta').length).toBeGreaterThan(15)
    expect(samplesFor('choir').length).toBeGreaterThan(10)
    expect(instrumentById('choir').attack).toBeGreaterThan(0.2)
  })
})
