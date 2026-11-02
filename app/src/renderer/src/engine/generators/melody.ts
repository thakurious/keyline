import { type GenContext, VELOCITY_BANDS } from '../exercise'
import { pick, rng } from '../random'
import { type Chord, chordName, chordSymbol, chordTones } from '../theory/chord'
import { type Key, keyId, keyName, keyScale, parseKey } from '../theory/key'
import { midiAtOrAbove, mod12, noteText, parseNote, pc, transpose } from '../theory/note'
import { numeralOf } from '../theory/numeral'
import { degreeSemitones } from '../theory/scale'
import { finish, sequence } from './common'
import { parseStep, voiceLead } from './progression'
import { type GeneratorSpec, INTERVALS } from './spec'

const DURATION: Record<string, number> = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 }

export interface MelodyNote {
  /** Semitones above the tonic, after alterations and octave marks; undefined for a rest. */
  semitones?: number
  degree?: number
  alter: number
  beats: number
}

/**
 * Parses the vault's melody grammar: one token per note, "degree/duration".
 *   3/q   degree 3, quarter      b7/e  flattened 7th, eighth     5^/q  up an octave
 *   5_/q  down an octave         1/q.  dotted                    1/h~  tied into the next
 *   r/q   rest                   |     bar line (ignored)
 */
export function parseMelody(tokens: string, mode: 'major' | 'minor'): MelodyNote[] {
  const scale = degreeSemitones(mode === 'major' ? 'major' : 'naturalMinor')
  const out: MelodyNote[] = []
  let tie = false
  for (const raw of tokens.split(/\s+/).filter((t) => t && t !== '|')) {
    const m = /^(r|([b#]*)(\d)([\^_]*))\/([whqes])(\.?)(~?)$/.exec(raw)
    if (!m) throw new Error(`Melody token not understood: "${raw}"`)
    const [, , accs = '', degText, octs = '', dur = 'q', dot, tilde] = m
    const beats = (DURATION[dur] ?? 1) * (dot ? 1.5 : 1)
    if (m[1] === 'r') {
      out.push({ alter: 0, beats })
      tie = false
      continue
    }
    const degree = Number(degText)
    const alter = [...accs].reduce((a, c) => a + (c === '#' ? 1 : -1), 0)
    const octave = [...octs].reduce((a, c) => a + (c === '^' ? 1 : -1), 0) + Math.floor((degree - 1) / 7)
    const semitones = (scale[(degree - 1) % 7] ?? 0) + alter + 12 * octave
    const prev = out.at(-1)
    if (tie && prev && prev.semitones === semitones) prev.beats += beats
    else out.push({ semitones, degree: ((degree - 1) % 7) + 1, alter, beats })
    tie = Boolean(tilde)
  }
  return out
}

type MelodySpec = Extract<GeneratorSpec, { kind: 'melody' }>

const DYNAMIC_NAME = { p: 'Soft', mf: 'Medium', f: 'Loud' }

export function melodyExercise(spec: MelodySpec, ctx: GenContext) {
  const key: Key = parseKey(spec.key)
  const notes = parseMelody(spec.tokens, key.mode)
  const base = spec.register ?? midiAtOrAbove(key.tonic, 55)
  const BAND = { p: VELOCITY_BANDS.soft, mf: VELOCITY_BANDS.medium, f: VELOCITY_BANDS.loud }
  let sounding = -1
  const scale = degreeSemitones(keyScale(key))
  const beatsPerBar = spec.beatsPerBar ?? 4
  const bed = spec.chords?.map((n) => parseStep(n, key))
  const chordAt = (beat: number) => bed?.[Math.floor(beat / beatsPerBar + 1e-6) % bed.length]
  let t = 0
  const targets = notes.flatMap((n) => {
    const start = t
    t += n.beats
    if (n.semitones === undefined || n.degree === undefined) return []
    const spelled = transpose(key.tonic, n.degree - 1, (scale[n.degree - 1] ?? 0) + n.alter)
    const midi = base + n.semitones
    sounding++
    const dynamic = spec.dynamics?.[sounding]
    // Over a chord bed, a note that belongs to the chord takes that chord tone's colour; passing notes stay plain.
    const chord = chordAt(start)
    const tone = chord ? chordTones(chord).find((c) => mod12(pc(c.note) - midi) === 0) : undefined
    const note = {
      midi,
      role: tone ? tone.role : !chord && n.degree === 1 ? ('root' as const) : ('melody' as const),
      label: noteText(spelled),
    }
    const doubled = spec.double ? { ...note, midi: midi + (spec.double === 'up' ? 12 : -12) } : undefined
    return [
      {
        notes: doubled ? [note, doubled].sort((x, y) => x.midi - y.midi) : [note],
        start,
        dur: n.beats,
        ...(dynamic ? { velocity: BAND[dynamic], prompt: DYNAMIC_NAME[dynamic] } : {}),
        ...(chord
          ? { chord: { symbol: chordSymbol(chord), numeral: numeralOf(chord, key), name: chordName(chord) } }
          : {}),
      },
    ]
  })
  const exercise = finish(
    {
      generator: 'melody',
      title: spec.title ?? `A melody in ${keyName(key)}`,
      skills: [
        `melody.degrees@${keyId(key)}`,
        ...(spec.tune ? [`melody.tune.${spec.tune}@${keyId(key)}`] : []),
        ...(spec.double ? ['orchestration.doubling'] : []),
        ...(spec.dynamics ? ['touch.shaping'] : []),
        ...(spec.register !== undefined ? ['orchestration.register'] : []),
      ],
      keyId: keyId(key),
      targets,
      beatsPerBar,
      hidden: spec.hidden,
      keepRegister: spec.register !== undefined,
      strictness: { octave: spec.hidden ? 'pitchClass' : 'exact', velocity: Boolean(spec.dynamics) },
    },
    ctx,
  )
  if (!bed) return exercise
  // The bed sits below the tune, voice-led from bar to bar. It is heard, not played, so it may go below the keyboard.
  const low = Math.min(...exercise.targets.flatMap((x) => x.notes.map((nn) => nn.midi)))
  const end = Math.max(...exercise.targets.map((x) => x.start + x.dur))
  const bars = Math.ceil(end / beatsPerBar - 1e-6)
  const chords = Array.from({ length: bars }, (_, b) => chordAt(b * beatsPerBar) as Chord)
  const voicings = voiceLead(chords, [low - 17, low - 1])
  const accompaniment = voicings.flatMap((v, b) =>
    v.notes.map((nn) => ({ midi: nn.midi, start: b * beatsPerBar, dur: beatsPerBar })),
  )
  return { ...exercise, accompaniment }
}

type EchoSpec = Extract<GeneratorSpec, { kind: 'echo' }>

/**
 * A short phrase to hear and play back. Mostly steps, an occasional small leap, starting and ending on
 * stable notes (1, 3 or 5) so it sounds like music rather than random notes.
 */
export function echoExercise(spec: EchoSpec, ctx: GenContext) {
  const key = parseKey(spec.key)
  const random = rng(ctx.seed)
  const length = spec.length ?? 4
  const maxLeap = spec.maxLeap ?? 2
  const scale = degreeSemitones(keyScale(key))
  const degrees: number[] = [pick(random, [1, 3, 5])]
  for (let i = 1; i < length; i++) {
    const prev = degrees[i - 1] ?? 1
    const step = random() < 0.7 ? pick(random, [-1, 1]) : pick(random, [-maxLeap, maxLeap])
    let next = Math.max(1, Math.min(8, prev + step))
    if (i === length - 1)
      next = [1, 3, 5, 8].reduce((a, b) => (Math.abs(b - prev) < Math.abs(a - prev) ? b : a))
    degrees.push(next)
  }
  const base = midiAtOrAbove(key.tonic, 55)
  const targets = sequence(
    degrees.map((d) => {
      const idx = (d - 1) % 7
      const note = transpose(key.tonic, idx, scale[idx] ?? 0)
      return {
        notes: [
          {
            midi: base + (scale[idx] ?? 0) + (d > 7 ? 12 : 0),
            role: 'melody' as const,
            label: noteText(note),
          },
        ],
        dur: 1,
      }
    }),
  )
  return finish(
    {
      generator: 'echo',
      title: `Hear it, play it back (${keyName(key)})`,
      skills: [spec.dictation ? `ear.dictation.${length}@${keyId(key)}` : `ear.echo@${keyId(key)}`],
      keyId: keyId(key),
      targets,
      hidden: true,
      strictness: { octave: 'pitchClass' },
    },
    ctx,
  )
}

type IntervalSpec = Extract<GeneratorSpec, { kind: 'interval' }>

/** Play a note, then the note an interval above it. */
export function intervalExercise(spec: IntervalSpec, ctx: GenContext) {
  const random = rng(ctx.seed)
  const roots = spec.root ? [spec.root] : ['C', 'D', 'E', 'F', 'G', 'A', 'Bb', 'Eb']
  const count = spec.count ?? 8
  const steps = Array.from({ length: count }, () => {
    const root = parseNote(pick(random, roots))
    const name = pick(random, spec.intervals)
    const iv = INTERVALS[name]
    const upper = transpose(root, iv.steps, iv.semitones)
    // Place the pair inside the keyboard, as near the middle as it will go.
    const [lo, hi] = ctx.range
    const centre = (lo + hi - iv.semitones) / 2
    let low = midiAtOrAbove(root, lo)
    while (low + 12 + iv.semitones <= hi && Math.abs(low + 12 - centre) < Math.abs(low - centre)) low += 12
    return { root, upper, low, high: low + iv.semitones, name: iv.name }
  })
  const targets = sequence(
    steps.flatMap((s) => [
      {
        notes: [{ midi: s.low, role: 'root' as const, label: noteText(s.root) }],
        dur: 1,
        prompt: `A ${s.name} above ${noteText(s.root)}`,
      },
      {
        notes: [{ midi: s.high, role: 'melody' as const, label: noteText(s.upper) }],
        dur: 1,
        prompt: `A ${s.name} above ${noteText(s.root)}`,
      },
    ]),
  )
  return finish(
    {
      generator: 'interval',
      title: spec.hidden ? 'Hear the interval, play it back' : 'Intervals',
      skills: spec.intervals.map((i) => (spec.hidden ? `ear.interval.${i}` : `interval.${i}`)),
      targets,
      hidden: spec.hidden,
      strictness: { octave: spec.hidden ? 'pitchClass' : 'exact' },
    },
    ctx,
  )
}
