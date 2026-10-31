import { describe, expect, it } from 'vitest'
import { generate } from '../generators'
import { assessCreation, type CreatedNote, CreateGrader } from './create'
import { scoreExercise } from './score'

const RANGE: [number, number] = [48, 72]
const n = (midi: number, start: number, inKey = true): CreatedNote => ({ midi, start, inKey })

describe('Create exercises', () => {
  const theme = generate(
    { kind: 'create', key: 'C', brief: 'theme', numerals: ['I', 'V', 'vi', 'IV'], tempo: 60 },
    { range: RANGE },
  )
  const brief = theme.create
  if (!brief) throw new Error('no brief')

  it('makes a bar per chord, a backing below the line, and a brief in the key', () => {
    expect(theme.targets.map((t) => t.chord?.symbol)).toEqual(['C', 'G', 'Am', 'F'])
    expect(theme.targets.every((t) => t.notes.length === 0)).toBe(true)
    expect(brief.scale.sort((a, b) => a - b)).toEqual([0, 2, 4, 5, 7, 9, 11])
    expect(brief.bars).toBe(4)
    expect(brief.chords[2]?.tones).toEqual([9, 0, 4])
    for (const g of theme.ghosts ?? []) expect(g.midi).toBeLessThanOrEqual(65)
    expect(theme.accompaniment?.length).toBe(12)
  })

  it('passes a line that stays in key, lands on chord notes and ends at home', () => {
    // E over C, D over G, C over A minor, then A … C over F: every bar starts on a chord note, ends on C.
    const line = [n(64, 0), n(65, 2), n(62, 4), n(60, 8), n(69, 12), n(67, 13), n(60, 14)]
    const { report, missesPerBar } = assessCreation(brief, line, 4, 'C')
    expect(missesPerBar).toEqual([0, 0, 0, 0])
    expect(report).toMatchObject({ inKey: 7, outOfKey: [], emptyBars: [], endedHome: true })
    expect(report.landings).toEqual({ ok: 4, total: 4, off: [] })
  })

  it('points out wrong notes, off-chord landings, empty bars and an open ending', () => {
    // F♯ is outside C major; D over A minor isn't a chord note; bar 2 is empty; the line ends on G.
    const line = [n(64, 0), n(66, 1, false), n(62, 8), n(65, 12), n(67, 15)]
    const { report, missesPerBar } = assessCreation(brief, line, 4, 'C')
    expect(report.outOfKey).toEqual(['F♯'])
    expect(report.emptyBars).toEqual([2])
    expect(report.landings.off).toEqual(['Am'])
    expect(report.endedHome).toBe(false)
    expect(missesPerBar).toEqual([0, 1, 1, 1])
  })

  it('checks that a question stays open and its answer comes home', () => {
    const qa = generate(
      { kind: 'create', key: 'C', brief: 'questionAnswer', numerals: ['I', 'V', 'V', 'I'] },
      { range: RANGE },
    ).create
    if (!qa) throw new Error('no brief')
    const good = assessCreation(qa, [n(64, 0), n(67, 4), n(62, 6), n(67, 8), n(60, 12)], 4, 'C')
    expect(good.report).toMatchObject({ questionOpen: true, answerHome: true })
    const closedTooSoon = assessCreation(qa, [n(64, 0), n(60, 6), n(67, 8), n(62, 13)], 4, 'C')
    expect(closedTooSoon.report).toMatchObject({ questionOpen: false, answerHome: false })
  })

  it('grades on the clock: in-key notes are hits, others wrong, and the brief is checked at the end', () => {
    const g = new CreateGrader(theme, { startTime: 1000 })
    const at = (beat: number) => 1000 + beat * 1000
    g.noteOn({ note: 64, velocity: 80, time: at(0) })
    g.noteOn({ note: 66, velocity: 80, time: at(1) })
    g.noteOff({ note: 64, velocity: 0, time: at(1) })
    g.noteOn({ note: 67, velocity: 80, time: at(4) })
    g.noteOn({ note: 69, velocity: 80, time: at(8) })
    g.noteOn({ note: 72, velocity: 80, time: at(12) })
    expect(g.tick(at(10))).toEqual([])
    expect(g.current).toBe(2)
    expect(g.tick(at(16.5))).toEqual([{ kind: 'finished' }])
    expect(g.finished).toBe(true)
    expect(g.notes[0]?.dur).toBe(1)
    const score = scoreExercise(theme, g.results)
    expect(score).toMatchObject({ hits: 4, wrongNotes: 1, missed: 0 })
    expect(g.report?.endedHome).toBe(true)
    // Notes after the backing has ended are ignored.
    expect(g.noteOn({ note: 61, velocity: 80, time: at(20) })).toEqual([])
  })
})

describe('melodies over a chord bed', () => {
  const ex = generate(
    {
      kind: 'melody',
      key: 'Am',
      tokens: '1/q 2/q 3/q 5/q | 4/q 3/q 4/q 6/q | 5/h #7_/q 2/q | 1/w',
      chords: ['i', 'iv', 'V', 'i'],
    },
    { range: RANGE },
  )

  it('colours chord notes by their role and leaves passing notes plain', () => {
    expect(ex.targets.map((t) => `${t.notes[0]?.label}:${t.notes[0]?.role}`)).toEqual([
      'A:root',
      'B:melody',
      'C:third',
      'E:fifth',
      'D:root',
      'C:melody',
      'D:root',
      'F:third',
      'E:root',
      'G♯:third',
      'B:fifth',
      'A:root',
    ])
    expect(ex.targets[9]?.chord?.symbol).toBe('E')
  })

  it('voices the bed below the tune, one chord per bar', () => {
    const low = Math.min(...ex.targets.map((t) => t.notes[0]?.midi ?? 0))
    expect(ex.accompaniment).toHaveLength(12)
    for (const a of ex.accompaniment ?? []) expect(a.midi).toBeLessThan(low)
    expect(new Set(ex.accompaniment?.map((a) => a.start))).toEqual(new Set([0, 4, 8, 12]))
  })

  it('hides ear melodies and accepts them in any octave', () => {
    const hidden = generate(
      { kind: 'melody', key: 'C', tokens: '1/q 2/q 3/h', hidden: true },
      { range: RANGE },
    )
    expect(hidden.hidden).toBe(true)
    expect(hidden.strictness.octave).toBe('pitchClass')
  })
})
