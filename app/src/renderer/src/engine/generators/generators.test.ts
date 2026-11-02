import { describe, expect, it } from 'vitest'
import { noteName } from '@/lib/music'
import { allMidis, fitsRange } from '../exercise'
import type { Quality } from '../theory/chord'
import { ALL_KEYS, parseKey } from '../theory/key'
import { parseNumeral } from '../theory/numeral'
import { type GeneratorSpec, generate } from './index'
import { movement, voiceLead } from './progression'

const KEYS25: [number, number] = [48, 72]
const labels = (ex: ReturnType<typeof generate>) =>
  ex.targets.map((t) => t.notes.map((n) => n.label).join('+')).join(' ')

describe('scale generator', () => {
  it('writes the D major scale with fingering', () => {
    const ex = generate({ kind: 'scale', key: 'D' })
    expect(labels(ex)).toBe('D E F♯ G A B C♯ D')
    expect(ex.targets.map((t) => t.notes[0]?.finger).join(' ')).toBe('1 2 3 1 2 3 4 5')
    expect(ex.skills).toEqual(['scale.major@D'])
    expect(ex.strictness.octave).toBe('exact')
  })

  it('goes up and back down', () => {
    const ex = generate({ kind: 'scale', key: 'Am', direction: 'updown' })
    expect(labels(ex)).toBe('A B C D E F G A G F E D C B A')
  })

  it('plays melodic minor up and natural minor down when asked', () => {
    const ex = generate({
      kind: 'scale',
      key: 'Am',
      scale: 'melodicMinor',
      direction: 'updown',
      descend: 'naturalMinor',
    })
    expect(labels(ex)).toBe('A B C D E F♯ G♯ A G F E D C B A')
    expect(ex.skills).toEqual(['scale.melodicMinor@Am'])
    expect(ex.title).toMatch(/down as natural minor/)
    // The way down reuses the fingers of the same degrees, in reverse.
    expect(ex.targets.map((t) => t.notes[0]?.finger).join('')).toBe('123123454321321')
  })

  it('plays scales of six and eight notes, without fingering, named by their starting note', () => {
    const whole = generate({ kind: 'scale', key: 'F#', scale: 'wholeTone' }, { range: KEYS25 })
    expect(labels(whole)).toBe('F♯ G♯ A♯ C D E F♯')
    expect(whole.title).toBe('F♯ whole-tone scale, right hand')
    expect(whole.skills).toEqual(['scale.wholeTone@F#'])
    expect(whole.targets.every((t) => t.notes[0]?.finger === undefined)).toBe(true)
    expect(whole.adaptations).toEqual([])
    expect(generate({ kind: 'scale', key: 'C', scale: 'octatonic' }).targets).toHaveLength(9)
    expect(labels(generate({ kind: 'scale', key: 'Em', scale: 'phrygianDominant' }))).toBe('E F G♯ A B C D E')
  })

  it('plays two octaves of C on 25 keys, and one octave of D with a note saying why', () => {
    expect(generate({ kind: 'scale', key: 'C', octaves: 2 }, { range: KEYS25 }).targets).toHaveLength(15)
    const d = generate({ kind: 'scale', key: 'D', octaves: 2 }, { range: KEYS25 })
    expect(d.targets).toHaveLength(8)
    expect(d.adaptations[0]).toMatch(/one octave/)
  })

  it('continues the fingering cycle across two octaves', () => {
    const ex = generate({ kind: 'scale', key: 'C', octaves: 2 }, { range: [36, 84] })
    expect(ex.targets.map((t) => t.notes[0]?.finger).join('')).toBe('123123412312345')
  })
})

describe('chord generators', () => {
  it('builds the seven chords of a key with numerals', () => {
    const ex = generate({ kind: 'diatonic', key: 'G' })
    expect(ex.targets.map((t) => t.chord?.symbol).join(' ')).toBe('G Am Bm C D Em F♯°')
    expect(ex.targets.map((t) => t.chord?.numeral).join(' ')).toBe('I ii iii IV V vi vii°')
  })

  it('names inverted chords as slash chords', () => {
    const ex = generate({ kind: 'chord', root: 'D', quality: 'minor', inversion: 1 })
    expect(ex.targets[0]?.chord?.symbol).toBe('Dm/F')
    expect(ex.targets[0]?.notes.map((n) => n.role)).toEqual(['third', 'fifth', 'root'])
    expect(ex.skills).toEqual(['triad.minor.inv1@D'])
  })

  it('uses the major V in minor keys when asked', () => {
    const ex = generate({ kind: 'diatonic', key: 'Am', degrees: [1, 4, 5], raisedSeventh: true })
    expect(ex.targets.map((t) => t.chord?.symbol).join(' ')).toBe('Am Dm E')
  })

  it('drills chord shapes without repeating one back to back', () => {
    const ex = generate(
      { kind: 'chords', roots: ['C', 'F', 'G'], qualities: ['major', 'minor'], count: 20 },
      { seed: 7 },
    )
    const symbols = ex.targets.map((t) => t.chord?.symbol)
    expect(symbols).toHaveLength(20)
    for (let i = 1; i < symbols.length; i++) expect(symbols[i]).not.toBe(symbols[i - 1])
  })
})

describe('progressions', () => {
  it('voice-leads I–IV–V–I with the smallest hand movement', () => {
    const ex = generate({ kind: 'progression', key: 'C', numerals: ['I', 'IV', 'V', 'I'] }, { range: KEYS25 })
    expect(ex.targets.map((t) => t.notes.map((n) => n.midi))).toEqual([
      [60, 64, 67],
      [60, 65, 69],
      [59, 62, 67],
      [60, 64, 67],
    ])
    expect(ex.targets.map((t) => t.chord?.numeral).join(' ')).toBe('I IV64 V6 I')
  })

  it('never moves further than a block-chord version would', () => {
    const key = parseKey('Eb')
    const chords = ['I', 'vi', 'IV', 'V'].map((n) => parseNumeral(n, key))
    const led = voiceLead(chords, KEYS25)
    for (let i = 1; i < led.length; i++) {
      const a = led[i - 1]?.notes.map((n) => n.midi) ?? []
      const b = led[i]?.notes.map((n) => n.midi) ?? []
      expect(movement(a, b)).toBeLessThanOrEqual(8)
    }
  })

  it('handles the epic minor loop', () => {
    const ex = generate({ kind: 'progression', key: 'Dm', numerals: ['i', '♭VI', '♭III', '♭VII'] })
    expect(ex.targets.map((t) => t.chord?.name).join(', ')).toBe('D minor, B♭ major, F major, C major')
  })
})

describe('melodies and ear', () => {
  it('reads the vault melody grammar', () => {
    const ex = generate({
      kind: 'melody',
      key: 'C',
      tokens: '3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q | 1/q 1/q 2/q 3/q | 3/q. 2/e 2/h',
    })
    expect(labels(ex)).toBe('E E F G G F E D C C D E E D D')
    expect(ex.targets.slice(-3).map((t) => [t.start, t.dur])).toEqual([
      [12, 1.5],
      [13.5, 0.5],
      [14, 2],
    ])
  })

  it('transposes the same melody to any key', () => {
    const ex = generate({ kind: 'melody', key: 'Eb', tokens: '1/q 2/q 3/q 4/q 5/h' })
    expect(labels(ex)).toBe('E♭ F G A♭ B♭')
  })

  it('handles altered degrees, octave marks, ties and rests', () => {
    const ex = generate({ kind: 'melody', key: 'C', tokens: 'b7/q r/q 5^/h~ 5^/q #4/q' })
    expect(labels(ex)).toBe('B♭ G F♯')
    expect(ex.targets[1]?.dur).toBe(3)
  })

  it('makes repeatable ear phrases that end on a stable note', () => {
    const a = generate({ kind: 'echo', key: 'G', length: 5 }, { seed: 3 })
    const b = generate({ kind: 'echo', key: 'G', length: 5 }, { seed: 3 })
    expect(labels(a)).toBe(labels(b))
    expect(a.hidden).toBe(true)
    expect(['G', 'B', 'D']).toContain(a.targets.at(-1)?.notes[0]?.label)
  })

  it('spells intervals correctly', () => {
    const ex = generate({ kind: 'interval', root: 'D', intervals: ['M3'], count: 1 })
    expect(labels(ex)).toBe('D F♯')
  })
})

describe('touch and rhythm', () => {
  it('gives every velocity step a band', () => {
    const ex = generate({ kind: 'velocity', count: 6 })
    expect(ex.targets.every((t) => t.velocity)).toBe(true)
    expect(ex.strictness.velocity).toBe(true)
  })

  it('grades legato on joined-up lines', () => {
    const ex = generate({ kind: 'legato', key: 'C' })
    expect(ex.strictness.legato).toBe(true)
    expect(labels(ex)).toBe('C D E F G F E D C')
  })

  it('lays out rhythms in beats', () => {
    const ex = generate({ kind: 'rhythm', pattern: [1, 1, 2], repeat: 2 })
    expect(ex.targets.map((t) => t.start)).toEqual([0, 1, 2, 4, 5, 6])
    expect(ex.strictness.timing).toBe(true)
  })
})

describe('every key fits a 25-key keyboard', () => {
  for (const key of ALL_KEYS) {
    it(key, () => {
      const specs: GeneratorSpec[] = [
        { kind: 'scale', key },
        { kind: 'diatonic', key, inversions: [0, 1, 2] },
        {
          kind: 'progression',
          key,
          numerals: key.endsWith('m') ? ['i', '♭VI', '♭III', '♭VII'] : ['I', 'V', 'vi', 'IV'],
        },
        { kind: 'melody', key, tokens: '1/q 3/q 5/q 8/q 5/q 3/q 1/h' },
        { kind: 'legato', key },
      ]
      for (const spec of specs) {
        const ex = generate(spec, { range: KEYS25 })
        expect(fitsRange(ex.targets, KEYS25), `${spec.kind}: ${allMidis(ex.targets).join(',')}`).toBe(true)
        expect(ex.octaveHint).toBe(0)
      }
    })
  }
})

describe('spread (open) voicings', () => {
  const spread = (root: string, quality: Quality) =>
    generate(
      { kind: 'chords', roots: [root], qualities: [quality], count: 1, voicing: 'open' },
      { range: [48, 72] },
    ).targets[0]?.notes.map((n) => noteName(n.midi))

  it('puts root and fifth at the bottom and the colour notes above, inside 25 keys', () => {
    expect(spread('C', 'add9')).toEqual(['C2', 'G2', 'D3', 'E3'])
    expect(spread('F', 'six')).toEqual(['F2', 'C3', 'D3', 'A3'])
    expect(spread('C', 'maj7')).toEqual(['C2', 'G2', 'B2', 'E3'])
  })

  it('grades the octave, since the spread is the point', () => {
    const ex = generate(
      { kind: 'chords', roots: ['C'], qualities: ['add9'], voicing: 'open' },
      { range: [48, 72] },
    )
    expect(ex.strictness.octave).toBe('exact')
    expect(ex.targets[0]?.prompt).toBe('C added ninth, spread')
  })
})

describe('progressions with harmony-lab steps', () => {
  const symbols = (ex: ReturnType<typeof generate>) => ex.targets.map((t) => t.chord?.symbol).join(' ')
  const numerals = (ex: ReturnType<typeof generate>) => ex.targets.map((t) => t.chord?.numeral).join(' ')

  it('plays a secondary dominant and shows it as written', () => {
    const ex = generate(
      { kind: 'progression', key: 'C', numerals: ['I', 'V7/V', 'V7', 'I'] },
      { range: KEYS25 },
    )
    expect(symbols(ex)).toMatch(/^C D7/)
    // Voice-leading may invert the chords after it, so only the written numerals are exact.
    expect(numerals(ex).split(' ').slice(0, 2)).toEqual(['I', 'V7/V'])
    expect(ex.skills[0]).toBe('progression.I-V7/V-V7-I@C')
  })

  it('keeps the Neapolitan sixth and the augmented sixth in their positions', () => {
    const neo = generate(
      { kind: 'progression', key: 'Am', numerals: ['i', 'N6', 'V', 'i'] },
      { range: KEYS25 },
    )
    const second = neo.targets[1]?.notes.map((n) => n.midi) ?? []
    // B♭ major in first inversion: D lowest, then F, then B♭.
    expect(second.map((m) => m % 12)).toEqual([2, 5, 10])
    expect(neo.targets[1]?.chord?.symbol).toBe('B♭/D')
    const ger = generate(
      { kind: 'progression', key: 'Am', numerals: ['i', 'Ger+6', 'V', 'i'] },
      { range: KEYS25 },
    )
    expect((ger.targets[1]?.notes.map((n) => n.midi % 12) ?? [])[0]).toBe(5) // the ♭6, F, is the lowest note
  })

  it('moves to a new key mid-progression', () => {
    const ex = generate(
      { kind: 'progression', key: 'C', numerals: ['I', 'vi', 'G:ii', 'G:V7', 'G:I'] },
      { range: KEYS25 },
    )
    expect(
      symbols(ex)
        .split(' ')
        .map((c) => c.split('/')[0]),
    ).toEqual(['C', 'Am', 'Am', 'D7', 'G'])
    expect(
      numerals(ex)
        .split(' ')
        .filter((n) => n.includes(':')),
    ).toEqual(['G:ii', 'G:V7', 'G:I'])
    expect(ex.targets.every((t) => t.notes.every((n) => n.midi >= 48 && n.midi <= 72))).toBe(true)
  })

  it('fits every harmony-lab progression from every key on 25 keys', () => {
    const cases: [string[], 'major' | 'minor'][] = [
      [['I', 'V7/V', 'V7', 'I'], 'major'],
      [['ii7', '♭II7', 'Imaj7'], 'major'],
      [['i', 'N6', 'V', 'i'], 'minor'],
      [['i', 'Ger+6', 'V', 'i'], 'minor'],
      [['i', 'Fr+6', 'V', 'i'], 'minor'],
      [['i', 'It+6', 'V', 'i'], 'minor'],
    ]
    for (const [steps, mode] of cases) {
      for (const key of ALL_KEYS.filter((k) => k.endsWith('m') === (mode === 'minor'))) {
        const ex = generate({ kind: 'progression', key, numerals: steps }, { range: KEYS25 })
        for (const t of ex.targets)
          for (const n of t.notes) expect(n.midi, `${steps} in ${key}`).toBeGreaterThanOrEqual(48)
        for (const t of ex.targets)
          for (const n of t.notes) expect(n.midi, `${steps} in ${key}`).toBeLessThanOrEqual(72)
      }
    }
  })
})

describe('ear exercises', () => {
  it('hides an interval pair and records the ear skill', () => {
    const ex = generate({ kind: 'interval', intervals: ['M3'], count: 3, hidden: true }, { range: KEYS25 })
    expect(ex.hidden).toBe(true)
    expect(ex.skills).toEqual(['ear.interval.M3'])
    expect(ex.strictness.octave).toBe('pitchClass')
    expect(ex.targets).toHaveLength(6)
    // The plain interval drill is unchanged.
    expect(generate({ kind: 'interval', intervals: ['M3'], count: 3 }).skills).toEqual(['interval.M3'])
  })

  it('hides chords, and keeps the quality as the skill whatever the root', () => {
    const ex = generate(
      { kind: 'chords', roots: ['C', 'G'], qualities: ['minor', 'dim'], count: 6, hidden: true },
      { range: KEYS25 },
    )
    expect(ex.hidden).toBe(true)
    expect([...ex.skills].sort()).toEqual(['ear.chord.dim', 'ear.chord.minor'])
  })

  it('hides a progression and plays its chords as pitch classes', () => {
    const ex = generate(
      { kind: 'progression', key: 'Am', numerals: ['i', 'iv', 'V', 'i'], hidden: true, beatsPerChord: 2 },
      { range: KEYS25 },
    )
    expect(ex.hidden).toBe(true)
    expect(ex.skills).toEqual(['ear.progression.i-iv-V-i@Am'])
    expect(ex.strictness.octave).toBe('pitchClass')
  })

  it('counts a dictated phrase towards the skill of its length', () => {
    const ex = generate({ kind: 'echo', key: 'G', length: 5, dictation: true }, { range: KEYS25 })
    expect(ex.skills).toEqual(['ear.dictation.5@G'])
    expect(generate({ kind: 'echo', key: 'G', length: 5 }, { range: KEYS25 }).skills).toEqual(['ear.echo@G'])
  })
})

describe('progressions with a left hand', () => {
  const KEYS37: [number, number] = [36, 72]

  it('puts the root of every chord below the right hand, as its own note', () => {
    const ex = generate(
      { kind: 'progression', key: 'C', numerals: ['I', 'IV', 'V', 'I'], bass: 'root' },
      { range: KEYS37 },
    )
    const lows = ex.targets.map((t) => t.notes[0])
    expect(lows.map((n) => n?.label)).toEqual(['C', 'F', 'G', 'C'])
    for (const t of ex.targets) {
      const [bass, ...rest] = t.notes.map((n) => n.midi)
      expect((bass ?? 0) < Math.min(...rest)).toBe(true)
      expect(t.notes).toHaveLength(4)
    }
    // The chord is still C, not C over C, and the numeral is plain.
    expect(ex.targets.map((t) => t.chord?.symbol.split('/')[0])).toEqual(['C', 'F', 'G', 'C'])
    expect(ex.targets.map((t) => t.chord?.numeral)).toEqual(['I', 'IV', 'V', 'I'])
    expect(ex.targets.some((t) => t.chord?.symbol.includes('/C'))).toBe(false)
  })

  it('doubles the bass an octave lower when asked, if the keyboard goes that far down', () => {
    const ex = generate(
      { kind: 'progression', key: 'C', numerals: ['I', 'IV'], bass: 'octave' },
      { range: [24, 96] },
    )
    for (const t of ex.targets) {
      const [a, b] = t.notes.map((n) => n.midi)
      expect((b ?? 0) - (a ?? 0)).toBe(12)
    }
    // On a keyboard that stops at 40 the lower octave would fall off the end, so it is left out.
    const small = generate(
      { kind: 'progression', key: 'C', numerals: ['I'], bass: 'octave' },
      { range: [40, 72] },
    )
    expect(small.targets[0]?.notes).toHaveLength(4)
    expect(Math.min(...(small.targets[0]?.notes.map((n) => n.midi) ?? []))).toBeGreaterThanOrEqual(40)
  })

  it('leaves a slash chord with the bass note it names', () => {
    const ex = generate(
      { kind: 'progression', key: 'C', numerals: ['I', 'V/7', 'vi'], bass: 'root' },
      { range: KEYS37 },
    )
    expect(ex.targets[1]?.chord?.symbol).toBe('G/B')
    expect(ex.targets[1]?.notes[0]?.label).toBe('B')
  })
})

describe('sketches: a tune over an accompaniment', () => {
  const KEYS61: [number, number] = [36, 96]
  const ODE = '3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q | 1/q 1/q 2/q 3/q | 3/q. 2/e 2/h'
  const sketch = (pattern: 'block' | 'rock' | 'arpeggio', over: Record<string, unknown> = {}) =>
    generate(
      {
        kind: 'sketch',
        key: 'C',
        pattern,
        tokens: ODE,
        chords: ['I', 'I', 'I', 'V7'],
        ...over,
      } as GeneratorSpec,
      { range: KEYS61 },
    )

  it('strikes the chord once a bar, together with the tune where they meet', () => {
    const ex = sketch('block')
    // 15 notes in the tune; the chord lands with the first note of each bar, which makes four steps with both hands.
    expect(ex.targets).toHaveLength(15)
    const first = ex.targets[0]
    // The left hand's tones are labelled by their place in the chord, the tune's note by its name.
    expect(first?.notes.map((n) => n.label)).toEqual(['R', '3', '5', 'E'])
    expect(first?.chord?.symbol).toBe('C')
    // The left hand is below the right, and the tune stays in the upper half of the keyboard.
    expect((first?.notes[2]?.midi ?? 0) < (first?.notes[3]?.midi ?? 0)).toBe(true)
    expect(ex.targets.filter((t) => t.notes.length > 1)).toHaveLength(4)
    expect(ex.skills).toEqual(['sketch.block@C', 'melody.degrees@C'])
  })

  it('rocks the chord low, high, middle, high on every beat', () => {
    const ex = sketch('rock')
    const bar1 = ex.targets
      .filter((t) => t.start < 4)
      .map((t) => t.notes.filter((n) => n.midi < 60)[0]?.label)
    expect(bar1).toEqual(['R', '5', '3', '5'])
    expect(ex.targets).toHaveLength(17)
  })

  it('plays a rising arpeggio, and fits the beats of a three-beat bar', () => {
    const ex = generate(
      {
        kind: 'sketch',
        key: 'C',
        pattern: 'arpeggio',
        beatsPerBar: 3,
        tokens: '1/h 3/e 1/e | 3/h 2/q | 1/h.',
        chords: ['I', 'I', 'I'],
      },
      { range: KEYS61 },
    )
    const low = ex.targets.map((t) => t.notes.filter((n) => n.midi < 60).map((n) => n.label)[0])
    expect(low.filter(Boolean)).toEqual(['R', '3', '5', 'R', '3', '5', 'R', '3', '5'])
  })

  it('fits 61 keys from every key, in every pattern', () => {
    for (const key of ALL_KEYS.filter((k) => !k.endsWith('m'))) {
      for (const pattern of ['block', 'rock', 'arpeggio'] as const) {
        const ex = sketch(pattern, { key })
        for (const t of ex.targets) {
          for (const n of t.notes) {
            expect(n.midi, `${key} ${pattern}`).toBeGreaterThanOrEqual(36)
            expect(n.midi, `${key} ${pattern}`).toBeLessThanOrEqual(96)
          }
        }
        expect(ex.octaveHint).toBe(0)
      }
    }
  })
})

describe('reductions and wide chords', () => {
  const KEYS88: [number, number] = [21, 108]

  it('doubles the root of a wide chord an octave up, with the bass no lower than 33', () => {
    const ex = generate(
      { kind: 'chords', roots: ['C'], qualities: ['major'], count: 1, voicing: 'wide' },
      { range: KEYS88 },
    )
    const midis = ex.targets[0]?.notes.map((n) => n.midi) ?? []
    expect(midis.map((m) => m % 12).sort((a, b) => a - b)).toEqual([0, 0, 4, 7])
    const root = Math.min(...midis)
    expect(root).toBeGreaterThanOrEqual(33)
    expect(midis).toContain(root + 12)
    expect(ex.strictness.octave).toBe('exact')
    expect(ex.title).toBe('Wide chords')
  })

  it('falls back to the spread voicing where there is no room for the octave', () => {
    const spread = generate(
      { kind: 'chords', roots: ['C'], qualities: ['major'], count: 1, voicing: 'open' },
      { range: [48, 59] },
    )
    const wide = generate(
      { kind: 'chords', roots: ['C'], qualities: ['major'], count: 1, voicing: 'wide' },
      { range: [48, 59] },
    )
    expect(wide.targets[0]?.notes.map((n) => n.midi)).toEqual(spread.targets[0]?.notes.map((n) => n.midi))
  })

  const passes = [
    { spec: { kind: 'melody', key: 'F', tokens: '1/w | 6_/w' } as GeneratorSpec, at: 40 },
    { spec: { kind: 'progression', key: 'F', numerals: ['I', 'vi'] } as GeneratorSpec, at: 56 },
    { spec: { kind: 'melody', key: 'F', tokens: '3/h 5/h | 6/w' } as GeneratorSpec, at: 74 },
  ]

  it('plays the passes of a cue as one piece, each part in its own register', () => {
    const ex = generate({ kind: 'reduction', title: 'A cue', passes }, { range: KEYS88 })
    expect(ex.skills).toEqual(['orchestration.reduction'])
    expect(ex.octaveHint).toBe(0)
    // Bar one: the bass, the three notes of the chord and the violin's first note, all at once, lowest first.
    const midis = ex.targets[0]?.notes.map((n) => n.midi) ?? []
    expect(midis).toHaveLength(5)
    expect(midis).toEqual([...midis].sort((a, b) => a - b))
    expect(midis[0]).toBeGreaterThanOrEqual(33)
    expect(midis[0]).toBeLessThan(48)
    expect(midis.at(-1)).toBeGreaterThanOrEqual(69)
    for (const t of ex.targets) for (const n of t.notes) expect(n.midi).toBeGreaterThanOrEqual(21)
  })

  it('keeps steps that fall at different moments apart, in time order', () => {
    const ex = generate({ kind: 'reduction', passes }, { range: KEYS88 })
    const starts = ex.targets.map((t) => t.start)
    expect(starts).toEqual([...starts].sort((a, b) => a - b))
    expect(new Set(starts).size).toBe(starts.length)
    // The violin's second note, on beat two, stands alone: nothing else starts there.
    expect(ex.targets.find((t) => t.start === 2)?.notes).toHaveLength(1)
  })
})

describe('left-hand mode', () => {
  const fingers = (ex: ReturnType<typeof generate>) => ex.targets.map((t) => t.notes[0]?.finger).join('')

  it('fingers and names a scale for the left hand, where the standard pattern applies', () => {
    const left = generate({ kind: 'scale', key: 'C' }, { leftHand: true })
    expect(left.hand).toBe('left')
    expect(left.title).toBe('C major scale, left hand')
    expect(fingers(left)).toBe('54321321')
    // The right hand is the default, and a spec that names a hand keeps it.
    expect(generate({ kind: 'scale', key: 'C' }).hand).toBe('right')
    expect(generate({ kind: 'scale', key: 'C', hand: 'right' }, { leftHand: true }).hand).toBe('right')
  })

  it('shows no finger numbers where no standard left-hand pattern is known, as for the right', () => {
    const ex = generate({ kind: 'scale', key: 'F#' }, { leftHand: true })
    expect(ex.hand).toBe('left')
    expect(ex.targets.every((t) => t.notes[0]?.finger === undefined)).toBe(true)
    expect(ex.adaptations.join(' ')).toMatch(/Finger numbers/)
  })

  it('numbers a five-finger line from the little finger up', () => {
    const right = generate({ kind: 'legato', key: 'C' })
    const left = generate({ kind: 'legato', key: 'C' }, { leftHand: true })
    expect(fingers(right)).toBe('123454321')
    expect(fingers(left)).toBe('543212345')
    expect([right.hand, left.hand]).toEqual(['right', 'left'])
  })
})
