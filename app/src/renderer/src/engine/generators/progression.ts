import type { GenContext } from '../exercise'
import {
  type Chord,
  chordName,
  chordSymbol,
  chordTones,
  inversionCount,
  type VoicedNote,
  voiceClose,
} from '../theory/chord'
import { type Key, keyId, keyName, parseKey } from '../theory/key'
import { numeralOf, parseNumeral } from '../theory/numeral'
import { finish } from './common'
import type { GeneratorSpec } from './spec'

/** Total semitones the hand moves between two voicings (voices matched bottom to top). */
export function movement(a: number[], b: number[]): number {
  const x = [...a].sort((p, q) => p - q)
  const y = [...b].sort((p, q) => p - q)
  const n = Math.min(x.length, y.length)
  let cost = 0
  for (let i = 0; i < n; i++) cost += Math.abs((x[i] ?? 0) - (y[i] ?? 0))
  // A voice that appears or disappears (triad to seventh) costs a little, so equal shapes are preferred.
  return cost + Math.abs(x.length - y.length) * 2
}

interface Voicing {
  notes: VoicedNote[]
  inversion: number
}

/** Every close voicing of a chord, in every inversion, inside the given window. */
function candidates(chord: Chord, low: number, high: number): Voicing[] {
  const out: Voicing[] = []
  for (let inversion = 0; inversion <= inversionCount(chord.quality); inversion++) {
    for (let floor = low; floor <= high; floor += 12) {
      for (let f = floor; f < floor + 12; f++) {
        const notes = voiceClose(chord, inversion, f)
        if ((notes[0]?.midi ?? 0) !== f) continue
        if ((notes.at(-1)?.midi ?? 0) > high) continue
        out.push({ notes, inversion })
      }
    }
  }
  return out
}

/**
 * Voice-leads a progression: the first chord in the chosen inversion near the middle of the keyboard, each
 * following chord in whichever inversion moves the hand least. This is the smooth movement taught in Act II.
 */
export function voiceLead(chords: Chord[], range: [number, number], startInversion = 0): Voicing[] {
  const [low, high] = range
  const out: Voicing[] = []
  const middle = Math.round((low + high) / 2) - 5
  for (const [i, chord] of chords.entries()) {
    const options = candidates(chord, low, high)
    if (i === 0) {
      const first =
        options
          .filter((o) => o.inversion === startInversion)
          .sort(
            (a, b) => Math.abs((a.notes[0]?.midi ?? 0) - middle) - Math.abs((b.notes[0]?.midi ?? 0) - middle),
          )[0] ?? options[0]
      if (first) out.push(first)
      continue
    }
    const prev = out.at(-1)?.notes.map((n) => n.midi) ?? []
    const best = options.sort(
      (a, b) =>
        movement(
          prev,
          a.notes.map((n) => n.midi),
        ) -
        movement(
          prev,
          b.notes.map((n) => n.midi),
        ),
    )[0]
    if (best) out.push(best)
  }
  return out
}

type ProgressionSpec = Extract<GeneratorSpec, { kind: 'progression' }>

export function progressionExercise(spec: ProgressionSpec, ctx: GenContext) {
  const key: Key = parseKey(spec.key)
  const once = spec.numerals.map((n) => parseNumeral(n, key))
  const chords = Array.from({ length: spec.repeat ?? 1 }, () => once).flat()
  const beats = spec.beatsPerChord ?? 4
  const voicings =
    spec.voicing === 'block'
      ? chords.map((c) => ({ notes: voiceClose(c, 0, 55), inversion: 0 }))
      : voiceLead(chords, ctx.range, spec.startInversion ?? 0)

  const targets = voicings.map((v, i) => {
    const chord = chords[i] as Chord
    const bass = v.notes[0]?.note
    return {
      notes: v.notes.map((n) => ({ midi: n.midi, role: n.role, label: n.label })),
      start: i * beats,
      dur: beats,
      chord: {
        symbol: chordSymbol({ ...chord, bass: v.inversion ? bass : undefined }),
        numeral: numeralOf(chord, key, v.inversion),
        name: chordName(chord),
      },
      prompt: numeralOf(chord, key, v.inversion),
    }
  })
  const name = spec.numerals.join('–')
  return finish(
    {
      generator: 'progression',
      title: `${name} in ${keyName(key)}`,
      skills: [
        `progression.${spec.numerals.join('-')}@${keyId(key)}`,
        ...(spec.voicing === 'block' ? [] : [`voiceLeading@${keyId(key)}`]),
      ],
      keyId: keyId(key),
      targets,
      strictness: { octave: spec.voicing === 'block' ? 'pitchClass' : 'exact' },
    },
    ctx,
  )
}

export { chordTones }
