import type { FilmTake } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { REELS, reelById } from '@/content/film'
import {
  cueTakes,
  fitToInstrument,
  generateLayer,
  instrumentForPass,
  LAYERS,
  laneSounds,
  notesFromTake,
  reelLanes,
  reelPasses,
  soundsLength,
  takeScore,
} from './film'
import { generate } from './generators'
import type { Take } from './take'

const take = (notes: [number, number, number][]): Take => ({
  events: notes.flatMap(([midi, on, off]) => [
    { type: 'noteon' as const, note: midi, velocity: 90, time: on },
    { type: 'noteoff' as const, note: midi, velocity: 0, time: off },
  ]),
  end: 5000,
})

describe('the film', () => {
  it('has a reel for each Act, with real Cues and chords that parse', () => {
    expect(REELS.map((r) => r.id)).toEqual(['1', '2', '3', '4', '5', 'M'])
    for (const reel of REELS) {
      expect(reel.cue ? reelPasses(reel).length : 0, reel.id).toBe(reel.cue ? reelPasses(reel).length : 0)
      for (const layer of LAYERS)
        expect(generateLayer(reel, layer.id).length, `${reel.id} ${layer.id}`).toBeGreaterThan(0)
    }
    for (const reel of REELS.filter((r) => r.cue)) expect(reelPasses(reel).length, reel.id).toBeGreaterThan(1)
  })
  it('reads the instrument a pass is written for', () => {
    expect(instrumentForPass('Celli and basses · roots')).toBe('cellos')
    expect(instrumentForPass('Violins · legato')).toBe('violins')
    expect(instrumentForPass('French horns · broad')).toBe('horn-vsco')
    expect(instrumentForPass('Strings · spiccato')).toBe('strings-spic')
    expect(instrumentForPass(undefined)).toBe('piano')
  })
  it('puts a wait-mode take on the grid and keeps the touch', () => {
    const reel = reelById('1')
    const mission = reel?.cue ? reelPasses(reel) : []
    expect(mission.length).toBeGreaterThan(0)
    const ex = generate(
      { kind: 'melody', key: 'C', title: 'x', tokens: '1/w | 4_/w' },
      { range: [48, 72], seed: 1 },
    )
    const notes = ex.targets.flatMap((t) => t.notes.map((n) => n.midi))
    const played = take(
      notes.map((m, i) => [m, 1000 + i * 3700, 1900 + i * 3700] as [number, number, number]),
    )
    const out = notesFromTake(ex, played, false)
    expect(out.map((n) => n.start)).toEqual(ex.targets.map((t) => t.start))
    expect(out.every((n) => n.velocity === 90)).toBe(true)
  })
  it('scores a take by its right notes', () => {
    expect(takeScore(8, 0, 0)).toBe(1)
    expect(takeScore(6, 1, 1)).toBeCloseTo(0.75)
    expect(takeScore(0, 0, 0)).toBe(1)
  })
  it('moves a lane into the instrument’s comfortable range by whole octaves', () => {
    const high = [{ midi: 72, start: 0, dur: 1, velocity: 80 }]
    const moved = fitToInstrument(high, 'basses')
    expect(moved[0]?.midi).toBeLessThan(60)
    expect((moved[0]?.midi ?? 0) % 12).toBe(0)
    expect(fitToInstrument(high, 'piano')).toBe(high)
  })
  it('fills lanes from takes, generates unlocked layers and locks the rest', () => {
    const reel = reelById('2') as NonNullable<ReturnType<typeof reelById>>
    const takes: FilmTake[] = [
      {
        reel: '2',
        slot: 'pass:0',
        kind: 'best',
        tempo: 72,
        score: 1,
        at: '',
        notes: [{ midi: 50, start: 0, dur: 4, velocity: 80 }],
      },
    ]
    const lanes = reelLanes(reel, {
      takes,
      open: (i) => i === 'string-orchestra' || i === 'cellos',
      how: (i) => `earn ${i}`,
    })
    const byId = Object.fromEntries(lanes.map((l) => [l.id, l]))
    expect(byId['pass:0']?.state).toBe('played')
    expect(byId['pass:1']?.state).toBe('empty')
    expect(byId['layer:strings']?.state).toBe('generated')
    expect(byId['layer:choir']?.state).toBe('locked')
    expect(byId['layer:choir']?.how).toBe('earn choir')
    const sounds = laneSounds(lanes)
    expect(sounds.length).toBeGreaterThan(1)
    expect(soundsLength(sounds)).toBeGreaterThan(0)
  })

  it('turns a cleared Cue into one take per pass, the final take replacing the last pass slot', () => {
    const reel = reelById('1') as NonNullable<ReturnType<typeof reelById>>
    const ex = generate(
      { kind: 'melody', key: 'C', title: 'x', tokens: '1/w | 4_/w' },
      { range: [48, 72], seed: 1 },
    )
    const notes = ex.targets.flatMap((t) => t.notes.map((n) => n.midi))
    const t = take(notes.map((m, i) => [m, 1000 + i * 3000, 2000 + i * 3000] as [number, number, number]))
    const score = { hits: 2, wrongNotes: 0, missed: 0 }
    const out = cueTakes(reel, [
      { exercise: ex, take: t, score },
      { exercise: ex, take: t, score },
      { exercise: ex, take: t, tempo: true, bpm: 72, score },
      undefined,
    ])
    expect(out.map((o) => o.slot)).toEqual(['pass:0', 'pass:1', 'pass:1'])
    expect(out.every((o) => o.reel === '1' && o.notes.length === 2)).toBe(true)
  })
})
