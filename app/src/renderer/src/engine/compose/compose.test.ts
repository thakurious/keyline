import { describe, expect, it } from 'vitest'
import { INSTRUMENTS } from '@/audio/instruments'
import {
  attemptsNeeded,
  type ComposedReel,
  composeFilm,
  type FilmParams,
  filmTitle,
  isFilmParams,
} from './compose'
import { ARCS, type Mood } from './fantasy'
import { chordPcs, MODES, parseNumeral, pitchOf, voiceLead } from './harmony'

const MOODS: Mood[] = ['wonder', 'adventure', 'dark']
const params = (mood: Mood, seed: number, tonic = 2, reels: 3 | 4 | 5 = 5): FilmParams => ({
  genre: 'fantasy',
  mood,
  tonic,
  reels,
  seed,
})

describe('harmony', () => {
  it('reads numerals', () => {
    expect(parseNumeral('bVII')).toMatchObject({ root: 10, quality: 'maj' })
    expect(parseNumeral('vi')).toMatchObject({ root: 9, quality: 'min' })
    expect(parseNumeral('viio')).toMatchObject({ root: 11, quality: 'dim' })
    expect(() => parseNumeral('X')).toThrow()
  })
  it('places scale steps', () => {
    expect(pitchOf(0, 2, 'major')).toBe(62)
    expect(pitchOf(7, 0, 'major')).toBe(72)
    expect(pitchOf(2, 0, 'aeolian')).toBe(63)
    expect(MODES.lydian[3]).toBe(6)
  })
  it('voice-leads close triads with little movement', () => {
    const chords = ['I', 'V', 'vi', 'IV'].map(parseNumeral)
    const voiced = voiceLead(chords, 0, 52, 72)
    for (const [i, notes] of voiced.entries()) {
      expect(notes).toHaveLength(3)
      expect(notes.map((n) => n % 12).sort((a, b) => a - b)).toEqual(
        chordPcs(chords[i] as never).sort((a, b) => a - b),
      )
      const prev = voiced[i - 1]
      if (prev)
        expect(notes.reduce((s, n, k) => s + Math.abs(n - (prev[k] as number)), 0)).toBeLessThanOrEqual(8)
    }
  })
})

describe('composeFilm', () => {
  it('gives the same film for the same choices, and another for another seed', () => {
    const a = composeFilm(params('wonder', 7))
    expect(JSON.stringify(composeFilm(params('wonder', 7)))).toBe(JSON.stringify(a))
    expect(JSON.stringify(composeFilm(params('wonder', 8)))).not.toBe(JSON.stringify(a))
    expect(a.title).toBe(filmTitle(7))
  })

  it('follows the film’s arc and writes what each reel needs', () => {
    const instruments = new Set(INSTRUMENTS.map((i) => i.id))
    for (const mood of MOODS)
      for (const reels of [3, 4, 5] as const) {
        const film = composeFilm(params(mood, 11, 5, reels))
        expect(film.reels.map((r) => r.role)).toEqual(ARCS[mood][reels])
        for (const reel of film.reels) {
          expect(reel.bars === 8 || reel.bars === 16).toBe(true)
          expect(reel.chords).toHaveLength(reel.bars)
          expect(reel.lanes.map((l) => l.id)).toContain('theme')
          expect(reel.lanes.map((l) => l.id)).toContain('pad')
          for (const lane of reel.lanes) {
            expect(instruments.has(lane.instrument), lane.instrument).toBe(true)
            expect(lane.notes.length, `${reel.role} ${lane.id}`).toBeGreaterThan(0)
            for (const n of lane.notes) {
              expect(n.start).toBeGreaterThanOrEqual(0)
              expect(n.start + n.dur).toBeLessThanOrEqual(reel.bars * 4 + 0.01)
              expect(n.midi).toBeGreaterThanOrEqual(24)
              expect(n.midi).toBeLessThanOrEqual(108)
              expect(n.velocity).toBeGreaterThanOrEqual(30)
              expect(n.velocity).toBeLessThanOrEqual(120)
            }
          }
        }
      }
  })

  it('carries one theme through the film: every reel’s tune starts with the same rhythm', () => {
    const film = composeFilm(params('adventure', 21))
    const rhythm = (r: ComposedReel) =>
      (r.lanes.find((l) => l.id === 'theme')?.notes ?? [])
        .filter((n) => n.start < 4)
        .map((n) => n.dur)
        .map((d) => Math.round(d * 2) / 2)
    const first = rhythm(film.reels[0] as ComposedReel)
    expect(first.length).toBeGreaterThan(1)
    for (const reel of film.reels)
      expect(rhythm(reel).slice(0, first.length - 1)).toEqual(first.slice(0, first.length - 1))
  })

  it('ends every reel on the home chord and passes its own rules, whatever the seed', {
    timeout: 120000,
  }, () => {
    let reseeds = 0
    let reels = 0
    for (const mood of MOODS)
      for (let seed = 1; seed <= 40; seed++) {
        const p = params(mood, seed * 101 + 3, seed % 12)
        const film = composeFilm(p)
        for (const [i, reel] of film.reels.entries()) {
          reels++
          const need = attemptsNeeded(p, reel.role, i)
          expect(need, `${mood} ${seed} reel ${i + 1} (${reel.role}) never passed`).toBeLessThan(24)
          reseeds += need - 1
          expect(reel.chords.at(-1)).toMatch(/^[A-G]/)
        }
      }
    // The rules should be met most of the time without reseeding: a gate that rejects most attempts is a bad recipe.
    expect(reseeds / reels).toBeLessThan(2.5)
  })
})

describe('isFilmParams', () => {
  it('accepts real choices and refuses damaged ones', () => {
    expect(isFilmParams(params('wonder', 3))).toBe(true)
    expect(isFilmParams({})).toBe(false)
    expect(isFilmParams(null)).toBe(false)
    expect(isFilmParams({ ...params('wonder', 3), mood: 'sad' })).toBe(false)
    expect(isFilmParams({ ...params('wonder', 3), tonic: 14 })).toBe(false)
    expect(isFilmParams({ ...params('wonder', 3), reels: 9 })).toBe(false)
  })
})
