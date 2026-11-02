import type { GenContext, Target, TargetNote } from '../exercise'
import { type Chord, chordName, chordSymbol, voiceClose } from '../theory/chord'
import { keyId, keyName, keyScale, parseKey } from '../theory/key'
import { midiAtOrAbove, noteText, transpose } from '../theory/note'
import { numeralOf } from '../theory/numeral'
import { degreeSemitones } from '../theory/scale'
import { finish } from './common'
import { parseMelody } from './melody'
import { parseStep } from './progression'
import type { GeneratorSpec } from './spec'

type SketchSpec = Extract<GeneratorSpec, { kind: 'sketch' }>

/** The left hand's notes for one bar of a chord: low root-position triad (or seventh), struck as the pattern says. */
function leftHand(chord: Chord, pattern: SketchSpec['pattern'], beats: number, floor: number, bar: number) {
  const voiced = voiceClose(chord, 0, midiAtOrAbove(chord.root, floor))
  const start = bar * beats
  const note = (i: number): TargetNote => {
    const v = voiced[i] as (typeof voiced)[number]
    return { midi: v.midi, role: v.role, label: v.label }
  }
  if (pattern === 'block') return [{ start, dur: beats, notes: voiced.map((_, i) => note(i)) }]
  const top = Math.min(2, voiced.length - 1)
  // Alberti: lowest, highest, middle, highest. Arpeggio: up through the chord, one tone to the beat.
  const order = pattern === 'rock' ? [0, top, 1, top] : [0, 1, top, 1]
  return Array.from({ length: Math.floor(beats) }, (_, beat) => ({
    start: start + beat,
    dur: 1,
    notes: [note(order[beat % order.length] as number)],
  }))
}

/** A tune in the right hand, an accompaniment in the left: both hands are struck together where they meet. */
export function sketchExercise(spec: SketchSpec, ctx: GenContext) {
  const key = parseKey(spec.key)
  const beatsPerBar = spec.beatsPerBar ?? 4
  const [low, high] = ctx.range
  const scale = degreeSemitones(keyScale(key))
  // The tune sits in the upper half of the keyboard, the accompaniment below it.
  const base = midiAtOrAbove(key.tonic, Math.round((low + high) / 2))
  const bed = spec.chords.map((c) => parseStep(c, key))

  const events: { start: number; dur: number; notes: TargetNote[]; chord?: Target['chord'] }[] = []
  let t = 0
  for (const n of parseMelody(spec.tokens, key.mode)) {
    const start = t
    t += n.beats
    if (n.semitones === undefined || n.degree === undefined) continue
    const spelled = transpose(key.tonic, n.degree - 1, (scale[n.degree - 1] ?? 0) + n.alter)
    events.push({
      start,
      dur: n.beats,
      notes: [{ midi: base + n.semitones, role: 'melody', label: noteText(spelled) }],
    })
  }
  const bars = Math.ceil(t / beatsPerBar - 1e-6)
  for (let bar = 0; bar < bars; bar++) {
    const chord = bed[bar % bed.length] as Chord
    const info = { symbol: chordSymbol(chord), numeral: numeralOf(chord, key), name: chordName(chord) }
    for (const [i, e] of leftHand(chord, spec.pattern, beatsPerBar, low + 5, bar).entries())
      events.push({ ...e, chord: i === 0 ? info : undefined })
  }

  // Notes struck at the same moment are one step, so the player plays both hands together.
  events.sort((a, b) => a.start - b.start)
  const targets: Target[] = []
  for (const e of events) {
    const last = targets.at(-1)
    if (last && Math.abs(e.start - last.start) < 1e-6) {
      last.notes = [...e.notes, ...last.notes].sort((a, b) => a.midi - b.midi)
      last.dur = Math.min(last.dur, e.dur)
      last.chord = last.chord ?? e.chord
    } else targets.push({ notes: [...e.notes], start: e.start, dur: e.dur, chord: e.chord })
  }

  return finish(
    {
      generator: 'sketch',
      title: spec.title ?? `A sketch in ${keyName(key)}`,
      skills: [`sketch.${spec.pattern}@${keyId(key)}`, `melody.degrees@${keyId(key)}`],
      keyId: keyId(key),
      targets,
      tempo: spec.tempo,
      beatsPerBar,
      strictness: { octave: 'exact' },
    },
    ctx,
  )
}
