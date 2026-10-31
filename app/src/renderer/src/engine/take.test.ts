import { describe, expect, it } from 'vitest'
import { readSmf } from '@/midi/smf'
import { type Take, takeNotes, takesToMidi } from './take'

const take = (events: Take['events'], end = 5000, zero?: number): Take => ({ events, end, zero })

describe('takes', () => {
  it('pairs presses and releases, keeps velocity, and ends held notes with the take', () => {
    const { notes, pedal } = takeNotes(
      take([
        { type: 'noteon', note: 62, velocity: 70, time: 1000 },
        { type: 'sustain', on: true, time: 1100 },
        { type: 'noteon', note: 65, velocity: 90, time: 1500 },
        { type: 'noteoff', note: 62, velocity: 0, time: 1600 },
        { type: 'sustain', on: false, time: 2000 },
      ]),
    )
    expect(notes).toEqual([
      { midi: 62, velocity: 70, start: 0, dur: 600 },
      { midi: 65, velocity: 90, start: 500, dur: 3500 },
    ])
    expect(pedal).toEqual([
      { time: 100, on: true },
      { time: 1000, on: false },
    ])
  })

  it('times a tempo-mode take from beat 1, so it lines up with the bars', () => {
    const { notes } = takeNotes(take([{ type: 'noteon', note: 60, velocity: 80, time: 1520 }], 2000, 1000))
    expect(notes[0]?.start).toBe(520)
  })

  it('writes a session as one track, each exercise on a new bar after a bar of rest', () => {
    const bytes = takesToMidi(
      [
        {
          beatsPerBar: 4,
          take: take([
            { type: 'noteon', note: 60, velocity: 80, time: 0 },
            { type: 'noteoff', note: 60, velocity: 0, time: 500 },
            { type: 'noteon', note: 64, velocity: 100, time: 500 },
            { type: 'noteoff', note: 64, velocity: 0, time: 1000 },
          ]),
        },
        { beatsPerBar: 4, take: take([]) },
        {
          beatsPerBar: 4,
          take: take([
            { type: 'noteon', note: 67, velocity: 60, time: 9000 },
            { type: 'noteoff', note: 67, velocity: 0, time: 9500 },
          ]),
        },
      ],
      { bpm: 120, name: 'Epic loop practice' },
    )
    if (!bytes) throw new Error('no file')
    const smf = readSmf(bytes)
    expect(smf.tempos[0]?.bpm).toBeCloseTo(120)
    const track = smf.tracks[1]
    expect(track?.name).toBe('Epic loop practice')
    // At 120 BPM a beat is 500 ms, 480 ticks.
    expect(track?.notes.map((n) => [n.midi, n.tick, n.ticks, n.velocity])).toEqual([
      [60, 0, 480, 80],
      [64, 480, 480, 100],
      // The first exercise ends in bar 1, so the next starts at bar 3, after a bar's rest.
      [67, 3840, 480, 60],
    ])
  })

  it('has nothing to save when nothing was played', () => {
    expect(takesToMidi([{ beatsPerBar: 4, take: take([]) }], { bpm: 90, name: 'x' })).toBeUndefined()
  })
})
