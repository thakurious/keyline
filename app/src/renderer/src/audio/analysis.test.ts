import { describe, expect, it } from 'vitest'
import { aWeight, decodeWav, measure } from './analysis'
import { encodeWav } from './wav'

const tone = (hz: number, seconds: number, amp: number, rate = 44100) =>
  Float32Array.from(
    { length: Math.round(seconds * rate) },
    (_, i) => amp * Math.sin((2 * Math.PI * hz * i) / rate),
  )

describe('analysis', () => {
  it('reads back what was written', () => {
    const t = tone(440, 0.1, 0.5)
    const { channels, rate } = decodeWav(encodeWav([t, t], 44100))
    expect(rate).toBe(44100)
    expect(channels).toHaveLength(2)
    expect(channels[0]?.[100]).toBeCloseTo(t[100] as number, 3)
  })
  it('weights the ear’s sensitivity: 1 kHz is 0 dB, deep bass is far below', () => {
    expect(10 * Math.log10(aWeight(1000))).toBeCloseTo(0, 0)
    expect(10 * Math.log10(aWeight(50))).toBeLessThan(-25)
    expect(10 * Math.log10(aWeight(3000))).toBeGreaterThan(0)
  })
  it('hears a louder tone as louder and a higher tone as brighter', () => {
    const quiet = measure([tone(440, 1, 0.05)], 44100)
    const loud = measure([tone(440, 1, 0.5)], 44100)
    expect(loud.loudDb - quiet.loudDb).toBeCloseTo(20, 0)
    expect(measure([tone(4000, 1, 0.2)], 44100).centroid).toBeGreaterThan(loud.centroid)
  })
  it('finds a click: a sudden burst at the top of the spectrum', () => {
    const smooth = tone(300, 1, 0.3)
    const clicked = Float32Array.from(smooth)
    for (let i = 0; i < 30; i++) clicked.set([(smooth[22050 + i] ?? 0) + (i % 2 ? 0.6 : -0.6)], 22050 + i)
    expect(measure([clicked], 44100).sharpDb).toBeGreaterThan(measure([smooth], 44100).sharpDb + 10)
  })
})
