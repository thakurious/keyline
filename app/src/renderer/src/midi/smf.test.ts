import { describe, expect, it } from 'vitest'
import { readSmf, SmfError, writeSmf } from './smf'

/** Builds a file by hand, so the reader is tested against bytes it didn't write itself. */
function file(format: number, ppq: number, tracks: number[][]): Uint8Array {
  const chunk = (id: string, data: number[]) => [
    ...[...id].map((c) => c.charCodeAt(0)),
    (data.length >>> 24) & 0xff,
    (data.length >>> 16) & 0xff,
    (data.length >>> 8) & 0xff,
    data.length & 0xff,
    ...data,
  ]
  return new Uint8Array([
    ...chunk('MThd', [0, format, 0, tracks.length, ppq >> 8, ppq & 0xff]),
    ...tracks.flatMap((t) => chunk('MTrk', t)),
  ])
}

describe('reading MIDI files', () => {
  it('reads notes, running status and note-on with velocity 0 as a release', () => {
    const smf = readSmf(
      file(0, 96, [
        [
          0,
          0xff,
          0x03,
          4,
          ...[...'Lead'].map((c) => c.charCodeAt(0)),
          0,
          0xff,
          0x51,
          3,
          0x07,
          0xa1,
          0x20, // 500000 µs per beat: 120 BPM
          0,
          0xff,
          0x58,
          4,
          3,
          2,
          24,
          8, // 3/4
          0,
          0xff,
          0x59,
          2,
          0xff,
          1, // one flat, minor: D minor
          0,
          0x90,
          62,
          80,
          96,
          65,
          70, // running status: another note-on
          0,
          62,
          0, // running status, velocity 0: D released
          0x81,
          0x40,
          0x80,
          65,
          0, // delta 192 (two bytes), F released
          0,
          0xff,
          0x2f,
          0,
        ],
      ]),
    )
    expect(smf.ppq).toBe(96)
    expect(smf.tempos[0]?.bpm).toBeCloseTo(120)
    expect(smf.timeSignatures[0]).toMatchObject({ numerator: 3, denominator: 4 })
    expect(smf.keySignatures[0]).toMatchObject({ sharps: -1, minor: true })
    const track = smf.tracks[0]
    expect(track?.name).toBe('Lead')
    expect(track?.notes).toEqual([
      { midi: 62, velocity: 80, tick: 0, ticks: 96, channel: 0 },
      { midi: 65, velocity: 70, tick: 96, ticks: 192, channel: 0 },
    ])
  })

  it('pairs repeated strikes of the same key in order, and ends unreleased notes with the track', () => {
    const smf = readSmf(
      file(0, 480, [[0, 0x91, 60, 90, 10, 0x91, 60, 50, 10, 0x81, 60, 0, 100, 0xff, 0x2f, 0]]),
    )
    expect(smf.tracks[0]?.notes).toEqual([
      { midi: 60, velocity: 90, tick: 0, ticks: 20, channel: 1 },
      { midi: 60, velocity: 50, tick: 10, ticks: 110, channel: 1 },
    ])
  })

  it('reads past SysEx', () => {
    const bytes = file(1, 480, [
      [0, 0xf0, 3, 1, 2, 0xf7, 0, 0x90, 60, 64, 0x83, 0x60, 0x80, 60, 0, 0, 0xff, 0x2f, 0],
    ])
    const smf = readSmf(bytes)
    expect(smf.tracks[0]?.notes).toEqual([{ midi: 60, velocity: 64, tick: 0, ticks: 480, channel: 0 }])
  })

  it('explains files it cannot read', () => {
    expect(() => readSmf(new TextEncoder().encode('not a midi file at all'))).toThrow(SmfError)
    expect(() => readSmf(file(1, 0xe250, [[0, 0xff, 0x2f, 0]]))).toThrow(/video frames/)
    expect(() => readSmf(file(0, 480, [[0, 0x90, 60]]))).toThrow(/ends in the middle/)
  })
})

describe('writing MIDI files', () => {
  it('round-trips notes, tempo, time signature, names, programs and the sustain pedal', () => {
    const bytes = writeSmf({
      ppq: 480,
      bpm: 84,
      timeSignature: [6, 8],
      tracks: [
        {
          name: 'Strings',
          program: 48,
          notes: [
            { midi: 50, velocity: 70, tick: 0, ticks: 960 },
            { midi: 57, velocity: 64, tick: 0, ticks: 960 },
            { midi: 50, velocity: 90, tick: 960, ticks: 200_000 },
          ],
          controllers: [{ tick: 10, controller: 64, value: 127 }],
        },
      ],
    })
    const smf = readSmf(bytes)
    expect(smf.format).toBe(1)
    expect(smf.tracks).toHaveLength(2)
    expect(smf.tempos[0]?.bpm).toBeCloseTo(84, 2)
    expect(smf.timeSignatures[0]).toMatchObject({ numerator: 6, denominator: 8 })
    const strings = smf.tracks[1]
    expect(strings?.name).toBe('Strings')
    expect(strings?.programs[0]?.program).toBe(48)
    expect(strings?.controllers).toEqual([{ tick: 10, controller: 64, value: 127, channel: 0 }])
    expect(strings?.notes.map((n) => [n.midi, n.tick, n.ticks, n.velocity])).toEqual([
      [50, 0, 960, 70],
      [57, 0, 960, 64],
      [50, 960, 200_000, 90],
    ])
  })

  it('keeps a note struck again on the tick its previous one ends', () => {
    const bytes = writeSmf({
      bpm: 120,
      tracks: [
        {
          notes: [
            { midi: 60, velocity: 80, tick: 0, ticks: 480 },
            { midi: 60, velocity: 80, tick: 480, ticks: 480 },
          ],
        },
      ],
    })
    expect(readSmf(bytes).tracks[1]?.notes.map((n) => [n.tick, n.ticks])).toEqual([
      [0, 480],
      [480, 480],
    ])
  })
})
