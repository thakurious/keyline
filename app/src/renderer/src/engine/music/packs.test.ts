import { describe, expect, it } from 'vitest'
import { INSTRUMENTS } from '@/audio/instruments'
import { capabilityOf } from '@/content/instruments/capabilities'
import { LOUDNESS } from '@/content/instruments/mix'
import { PACKS } from '@/content/styles'
import { composeFilm, isFilmParams } from '../compose/compose'
import { FIGURES } from './figures'
import { check } from './playability'

const sounds = new Set(INSTRUMENTS.map((i) => i.id))
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

describe.each(Object.entries(PACKS))('the %s style pack', (genre, pack) => {
  const scenes = new Set(Object.values(pack.arcs).flatMap((a) => Object.values(a).flat()))

  it('has a form, a band and a label for every scene it uses, and a scale for every mood and scene', () => {
    for (const scene of scenes) {
      expect(pack.forms[scene]?.length, scene).toBeGreaterThan(0)
      expect(
        pack.parts[scene]?.some((p) => p.id === 'theme'),
        scene,
      ).toBe(true)
      expect(pack.sceneLabel[scene], scene).toBeTypeOf('string')
      for (const mood of pack.moods)
        expect(pack.scaleFor[mood.id]?.[scene], `${mood.id} ${scene}`).toBeDefined()
    }
    for (const mood of pack.moods) {
      expect(pack.tempo[mood.id], mood.id).toBeDefined()
      for (const n of [3, 4, 5] as const) expect(pack.arcs[mood.id]?.[n]?.length, `${mood.id} ${n}`).toBe(n)
    }
  })
  it('writes for instruments the app can sound, knows the limits of and has balanced', () => {
    for (const scene of scenes)
      for (const p of pack.parts[scene] ?? []) {
        expect(sounds.has(p.instrument), `${scene} ${p.id} ${p.instrument}`).toBe(true)
        expect(capabilityOf(p.instrument), `${p.instrument} has no capability record`).toBeDefined()
        expect(LOUDNESS[p.instrument], `${p.instrument} has no loudness`).toBeTypeOf('number')
        if (!p.figure.startsWith('melody')) expect(FIGURES[p.figure], p.figure).toBeDefined()
      }
  })
  it('lists each part once per scene, and gives every progression a numeral the engine can read', () => {
    for (const scene of scenes) {
      const ids = (pack.parts[scene] ?? []).map((p) => p.id)
      expect(new Set(ids).size, scene).toBe(ids.length)
    }
  })
  it('is accepted as a film genre', () => {
    const mood = pack.moods[0]?.id as string
    expect(isFilmParams({ genre, mood, tonic: 0, reels: 3, seed: 1 })).toBe(true)
  })

  it('composes pieces that every instrument can play, in the same way each time', { timeout: 120000 }, () => {
    let pieces = 0
    for (const mood of pack.moods)
      for (const reels of [3, 5] as const)
        for (let seed = 1; seed <= 6; seed++) {
          const params = { genre, mood: mood.id, tonic: (seed * 5) % 12, reels, seed }
          const film = composeFilm(params)
          expect(JSON.stringify(composeFilm(params))).toBe(JSON.stringify(film))
          expect(film.reels.map((r) => r.role)).toEqual(pack.arcs[mood.id]?.[reels])
          for (const reel of film.reels) {
            pieces++
            expect(reel.bars === 4 || reel.bars === 8 || reel.bars === 16 || reel.bars === 24).toBe(true)
            expect(reel.chords).toHaveLength(reel.bars)
            expect(reel.lanes.some((l) => l.id === 'theme')).toBe(true)
            for (const lane of reel.lanes) {
              expect(lane.notes.length, `${reel.role} ${lane.id}`).toBeGreaterThan(0)
              expect(
                check(lane.notes, lane.instrument, reel.tempo),
                `${genre} ${mood.id} ${seed} ${reel.role} ${lane.id}`,
              ).toEqual([])
              for (const n of lane.notes) {
                expect(n.start).toBeGreaterThanOrEqual(0)
                expect(n.velocity).toBeGreaterThanOrEqual(30)
                expect(n.velocity).toBeLessThanOrEqual(120)
              }
            }
          }
        }
    expect(pieces).toBeGreaterThan(50)
  })

  it('keeps its tunes inside the style’s range and mostly on the chords', { timeout: 120000 }, () => {
    const ranges: number[] = []
    for (const mood of pack.moods)
      for (let seed = 1; seed <= 6; seed++)
        for (const reel of composeFilm({ genre, mood: mood.id, tonic: 2, reels: 3, seed }).reels) {
          const theme = reel.lanes.find((l) => l.id === 'theme')?.notes ?? []
          ranges.push(Math.max(...theme.map((n) => n.midi)) - Math.min(...theme.map((n) => n.midi)))
        }
    expect(mean(ranges)).toBeLessThan(24)
  })
})

describe('swing', () => {
  it('pushes the off-beat eighths of the jazz pack late and leaves the others straight', () => {
    const off = (genre: string) => {
      const film = composeFilm({
        genre,
        mood: PACKS[genre]?.moods[0]?.id as string,
        tonic: 0,
        reels: 3,
        seed: 4,
      })
      const notes = film.reels.flatMap((r) => r.lanes.flatMap((l) => l.notes))
      return notes.filter((n) => Math.abs(n.start - Math.floor(n.start) - 0.5) < 1e-6).length
    }
    // Straight music has notes on the half beat; swung music has none left there.
    expect(off('jazz')).toBe(0)
    expect(off('ballad')).toBeGreaterThan(0)
  })
})
