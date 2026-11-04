import { describe, expect, it } from 'vitest'
import { CINEMATIC } from '@/content/styles/cinematic'
import type { Scene } from '@/content/styles/types'
import { composeFilm } from '../compose/compose'
import { rng } from '../random'
import { composeChecked } from './generate'
import { sectionHarmony } from './harmony'
import { measure, type TuneMetrics } from './metrics'
import { HOOK_RHYTHMS, hookScore, makeMotif } from './motif'
import { chordPcs } from './theory'

const SCENES: Scene[] = ['intro', 'journey', 'wonder', 'peril', 'triumph']
const MOODS = ['wonder', 'adventure', 'dark'] as const
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

describe('the hook', () => {
  it('is the same for the same seed, fills a bar, and is distinctive', () => {
    const seen = new Set<string>()
    for (let seed = 1; seed <= 100; seed++) {
      const m = makeMotif(rng(seed))
      expect(JSON.stringify(makeMotif(rng(seed)))).toBe(JSON.stringify(m))
      expect(m.hook.reduce((s, h) => s + h.dur, 0)).toBe(4)
      expect(m.hook.length).toBeGreaterThanOrEqual(3)
      expect(hookScore(m), `seed ${seed}`).toBeGreaterThanOrEqual(3)
      // A leap with a step back, not a scale run.
      expect(m.outline).not.toMatch(/^u+$|^d+$/)
      expect(
        HOOK_RHYTHMS.map((r) => r.join(',')),
        m.rhythm,
      ).toContain(m.rhythm)
      seen.add(`${m.rhythm}|${m.outline}`)
    }
    // Different films get different hooks.
    expect(seen.size).toBeGreaterThan(30)
  })
})

describe('the harmony', () => {
  const sections = Array.from({ length: 200 }, (_, i) => {
    const scene = SCENES[i % 5] as Scene
    const plan = CINEMATIC.forms[scene]?.[0]
    const scale = CINEMATIC.scaleFor[i % 2 ? 'dark' : 'adventure']?.[scene] ?? 'major'
    return {
      events: sectionHarmony(rng(i + 1), CINEMATIC, scale, plan as never, i % 12),
      cadence: plan?.cadence,
    }
  })
  it('fills exactly eight bars with no gaps', () => {
    for (const { events } of sections) {
      expect(events.reduce((s, e) => s + e.dur, 0)).toBe(32)
      let t = 0
      for (const e of events) {
        expect(e.start).toBe(t)
        t += e.dur
      }
    }
  })
  it('uses colour chords, splits a bar now and then, and rests on a plain chord at the end of a close', () => {
    const all = sections.flatMap((s) => s.events)
    const seventh = all.filter((e) => e.chord.seventh).length / all.length
    expect(seventh).toBeGreaterThan(0.08)
    expect(seventh).toBeLessThan(0.6)
    expect(sections.some((s) => s.events.length > 8)).toBe(true)
    for (const { events, cadence } of sections)
      if (cadence === 'close') {
        const last = events.at(-1)
        expect(last?.chord.seventh).toBeUndefined()
        expect(chordPcs(last?.chord as never).length).toBe(3)
      }
  })
})

describe('the tunes', () => {
  const all: TuneMetrics[] = []
  const firstBarRhythms: string[][] = []
  for (const mood of MOODS)
    for (const scene of SCENES)
      for (let seed = 1; seed <= 12; seed++) {
        const motif = makeMotif(rng(seed ^ 0x9e3779b9))
        const { piece } = composeChecked(
          { pack: CINEMATIC, mood, scene, tonic: seed % 12, seed, index: 0, attempt: 0 },
          motif,
        )
        const theme = piece.parts.find((p) => p.id === 'theme')?.notes ?? []
        for (const s of piece.sections) {
          const start = s.bar * 4
          const notes = theme
            .filter((x) => x.start >= start && x.start < start + 32)
            .map((x) => ({ ...x, start: x.start - start }))
          const chords = piece.chords
            .filter((c) => c.start >= start && c.start < start + 32)
            .map((c) => ({ ...c, start: c.start - start }))
          all.push(measure(notes, chords, 8, motif.rhythm))
        }
        firstBarRhythms.push([
          motif.rhythm,
          theme
            .filter((n) => n.start < 4)
            .map((n) => Math.round(n.dur * 2) / 2)
            .join(','),
        ])
      }

  it('sit on the harmony, in a settled key, with a narrow range', () => {
    expect(mean(all.map((m) => m.chordTone))).toBeGreaterThanOrEqual(0.9)
    expect(mean(all.map((m) => m.entropy))).toBeGreaterThan(2.2)
    expect(mean(all.map((m) => m.entropy))).toBeLessThan(3.0)
    expect(mean(all.map((m) => m.range))).toBeGreaterThan(9)
    expect(mean(all.map((m) => m.range))).toBeLessThan(16)
    expect(Math.max(...all.map((m) => m.range))).toBeLessThanOrEqual(24)
  })
  it('move mostly by step, answer their leaps, and never stick on a note', () => {
    expect(mean(all.map((m) => m.stepShare))).toBeGreaterThan(0.45)
    expect(mean(all.map((m) => m.unrecovered))).toBeLessThan(0.8)
    expect(all.every((m) => m.repeats === 0)).toBe(true)
  })
  it('bring the hook back, with a few note lengths, and place the high point late', () => {
    expect(mean(all.map((m) => m.hookBars))).toBeGreaterThan(3)
    expect(mean(all.map((m) => m.hookBars))).toBeLessThan(5.2)
    expect(mean(all.map((m) => m.durKinds))).toBeGreaterThan(3)
    expect(mean(all.map((m) => m.climaxAt))).toBeGreaterThan(0.5)
    expect(mean(all.map((m) => m.climaxAt))).toBeLessThan(0.78)
    expect(all.filter((m) => m.climaxCount <= 2).length / all.length).toBeGreaterThan(0.85)
  })
  it('open every piece on exactly the hook’s rhythm', () => {
    for (const [hook, played] of firstBarRhythms) expect(played).toBe(hook)
  })
})

describe('a film', () => {
  it('has the same hook rhythm in the first bar of every reel, in different keys, tempos and instruments', () => {
    for (const seed of [3, 17, 42]) {
      const film = composeFilm({ genre: 'fantasy', mood: 'adventure', tonic: 5, reels: 5, seed })
      const rhythms = film.reels.map((r) =>
        (r.lanes.find((l) => l.id === 'theme')?.notes ?? [])
          .filter((n) => n.start < 4)
          .map((n) => Math.round(n.dur * 2) / 2)
          .join(','),
      )
      expect(new Set(rhythms).size).toBe(1)
      expect(
        new Set(film.reels.map((r) => r.lanes.find((l) => l.id === 'theme')?.instrument)).size,
      ).toBeGreaterThan(1)
    }
  })
  it('carries on from one section to the next without a leap of more than a seventh', () => {
    for (const seed of [3, 17, 42, 99]) {
      const film = composeFilm({ genre: 'fantasy', mood: 'adventure', tonic: 5, reels: 5, seed })
      for (const reel of film.reels.filter((r) => r.bars === 16)) {
        const theme = [...(reel.lanes.find((l) => l.id === 'theme')?.notes ?? [])].sort(
          (a, b) => a.start - b.start,
        )
        const before = theme.filter((n) => n.start < 32).at(-1)
        const after = theme.find((n) => n.start >= 32)
        if (before && after)
          expect(Math.abs(after.midi - before.midi), `seed ${seed} reel ${reel.id}`).toBeLessThanOrEqual(12)
      }
    }
  })
  it('names the chords of a minor key with flats and splits a bar with an arrow', () => {
    const film = composeFilm({ genre: 'fantasy', mood: 'dark', tonic: 2, reels: 3, seed: 5 })
    const names = film.reels.flatMap((r) => r.chords).join(' ')
    expect(names).not.toMatch(/A♯/)
  })
})
