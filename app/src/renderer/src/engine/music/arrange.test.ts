import type { FilmNote } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { CAPABILITIES } from '@/content/instruments/capabilities'
import { canCarryTune, ENSEMBLE_CHOICES, PRESETS } from '@/content/instruments/ensembles'
import { PACKS } from '@/content/styles'
import { composeFilm } from '../compose/compose'
import { arrange } from './arrange'
import { effortOf } from './effort'
import { check } from './playability'

const QUARTET = ['violins', 'violas', 'cellos', 'basses']
const n = (midi: number, start: number): FilmNote => ({ midi, start, dur: 1, velocity: 70 })

describe('the arranger', () => {
  const band = PACKS.fantasy?.parts.peril ?? []
  it('leaves the style’s own band alone when nothing is chosen', () => {
    expect(arrange(band)).toBe(band)
    expect(arrange(band, [])).toBe(band)
  })
  it('gives every part to a chosen instrument, keeps the tune, and drops what nothing can play', () => {
    const arranged = arrange(band, QUARTET)
    expect(arranged.some((p) => p.id === 'theme')).toBe(true)
    for (const p of arranged) expect(QUARTET, p.id).toContain(p.instrument)
    // The bass goes to an instrument that reaches down.
    const bass = arranged.find((p) => p.id === 'bass')
    expect((CAPABILITIES[bass?.instrument ?? '']?.range[0] ?? 99) <= 48).toBe(true)
  })
  it('keeps an instrument that is already chosen where the style put it', () => {
    const arranged = arrange(band, ['cellos', 'basses', 'trombone', 'timpani', 'strings-spic'])
    expect(arranged.find((p) => p.id === 'theme')?.instrument).toBe('cellos')
    expect(arranged.find((p) => p.id === 'timpani')?.instrument).toBe('timpani')
  })
  it('does not double the tune on the instrument that plays it', () => {
    const arranged = arrange(PACKS.fantasy?.parts.journey ?? [], ['violins'])
    expect(arranged.some((p) => p.id === 'double')).toBe(false)
  })
  it('still writes a tune for any choice, so nothing crashes', () => {
    expect(arrange(band, ['timpani']).some((p) => p.id === 'theme')).toBe(true)
  })
  it('says what an instrument can carry', () => {
    expect(canCarryTune(['violins'])).toBe(true)
    expect(canCarryTune(['timpani', 'tuba'])).toBe(false)
  })
})

describe('the choices offered', () => {
  it('are all instruments the engine knows, and every preset can carry a tune', () => {
    for (const c of ENSEMBLE_CHOICES) expect(CAPABILITIES[c.id], c.id).toBeDefined()
    for (const p of PRESETS.filter((x) => x.instruments.length)) {
      expect(canCarryTune(p.instruments), p.id).toBe(true)
      for (const id of p.instruments) expect(CAPABILITIES[id], `${p.id}: ${id}`).toBeDefined()
    }
  })
})

describe('a film written for the instruments chosen', () => {
  it('uses only those instruments and is playable, in every style', { timeout: 300000 }, () => {
    for (const [genre, pack] of Object.entries(PACKS))
      for (const preset of PRESETS.filter((p) => p.instruments.length))
        for (let seed = 1; seed <= 2; seed++) {
          const mood = pack.moods[seed % pack.moods.length]?.id as string
          const film = composeFilm({
            genre,
            mood,
            tonic: seed * 3,
            reels: 3,
            seed,
            ensemble: preset.instruments,
          })
          for (const reel of film.reels) {
            expect(
              reel.lanes.some((l) => l.id === 'theme'),
              `${genre} ${preset.id}`,
            ).toBe(true)
            for (const lane of reel.lanes) {
              expect(preset.instruments, `${genre} ${preset.id} ${reel.role} ${lane.id}`).toContain(
                lane.instrument,
              )
              expect(
                check(lane.notes, lane.instrument, reel.tempo),
                `${genre} ${preset.id} ${lane.id}`,
              ).toEqual([])
            }
          }
        }
  })
  it('is the same as the style’s own film when no instruments are chosen, and differs when they are', () => {
    const base = { genre: 'fantasy', mood: 'adventure', tonic: 2, reels: 3 as const, seed: 9 }
    const reels = (p: Parameters<typeof composeFilm>[0]) => JSON.stringify(composeFilm(p).reels)
    expect(reels({ ...base, ensemble: [] })).toBe(reels(base))
    expect(reels({ ...base, ensemble: QUARTET })).not.toBe(reels(base))
  })
  it('lets the player play every part except a copy of the tune', () => {
    const film = composeFilm({ genre: 'fantasy', mood: 'wonder', tonic: 0, reels: 3, seed: 3 })
    for (const lane of film.reels.flatMap((r) => r.lanes)) {
      expect(lane.playable, lane.id).toBe(lane.id !== 'double')
      expect(['easy', 'medium', 'hard']).toContain(lane.effort)
    }
  })
})

describe('effort', () => {
  it('is easy for single notes and chords of three, and harder for a fast run or a big chord', () => {
    expect(effortOf([n(60, 0), n(62, 1), n(64, 2)], 100).level).toBe('easy')
    expect(effortOf([n(60, 0), n(64, 0), n(67, 0)], 100).level).toBe('easy')
    const run = Array.from({ length: 16 }, (_, i) => ({ ...n(60 + (i % 5), i * 0.25), dur: 0.2 }))
    expect(effortOf(run, 120).level).toBe('hard')
    expect(
      effortOf(
        [48, 52, 55, 60, 64].map((m) => n(m, 0)),
        100,
      ).level,
    ).toBe('hard')
  })
})
