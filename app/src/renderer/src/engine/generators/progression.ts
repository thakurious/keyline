import type { GenContext } from '../exercise'
import {
  type Chord,
  chordName,
  chordSymbol,
  chordTones,
  inversionCount,
  parseChordSymbol,
  type VoicedNote,
  voiceClose,
} from '../theory/chord'
import { type Key, keyId, keyName, parseKey } from '../theory/key'
import { midiAtOrAbove, noteText, pc } from '../theory/note'
import { isSpecialNumeral, numeralOf, parseNumeral } from '../theory/numeral'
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
    if (chord.inversion !== undefined && inversion !== chord.inversion) continue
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

/** The key a step is written in: "G:ii" is the ii of G major, whatever key the progression began in. */
const KEYED_STEP = /^([A-G][b#]?m?):(.+)$/

/**
 * One step of a progression, written as a numeral ("♭VI", "IV/1", "V7/V"), a numeral in another key for a
 * modulation ("G:ii"), or, for the player's own music, a chord symbol.
 */
export function parseStep(text: string, key: Key): Chord {
  const keyed = KEYED_STEP.exec(text)
  if (keyed) return parseStep(keyed[2] as string, parseKey(keyed[1] as string))
  try {
    return parseNumeral(text, key)
  } catch (err) {
    const chord = parseChordSymbol(text)
    if (!chord) throw err
    return chord
  }
}

export function progressionExercise(spec: ProgressionSpec, ctx: GenContext) {
  const key: Key = parseKey(spec.key)
  // A left-hand root under every chord that doesn't already name its own bass note (C/E keeps its E).
  const once = spec.numerals.map((n) => {
    const chord = parseStep(n, key)
    return spec.bass && !chord.bass ? { ...chord, bass: chord.root } : chord
  })
  const chords = Array.from({ length: spec.repeat ?? 1 }, () => once).flat()
  const written = Array.from({ length: spec.repeat ?? 1 }, () => spec.numerals).flat()
  const beats = spec.beatsPerChord ?? 4
  // A bass note under the chord (a pedal, or a slash chord) takes the bottom octave; the chords move above it.
  const withBass = chords.some((c) => c.bass)
  const [low, high] = ctx.range
  const voicings =
    spec.voicing === 'block'
      ? chords.map((c) => ({ notes: voiceClose(c, c.inversion ?? 0, 55), inversion: c.inversion ?? 0 }))
      : voiceLead(
          chords,
          withBass ? [Math.min(low + 12, high - 12), high] : ctx.range,
          spec.startInversion ?? 0,
        )

  const targets = voicings.map((v, i) => {
    const chord = chords[i] as Chord
    const bass = v.notes[0]?.note
    const notes = v.notes.map((n) => ({ midi: n.midi, role: n.role, label: n.label }))
    if (chord.bass) {
      const top = (v.notes[0]?.midi ?? low + 12) - 1
      const bassMidi = midiAtOrAbove(chord.bass, top - 11)
      notes.unshift({ midi: bassMidi, role: 'root', label: noteText(chord.bass) })
      // The left hand's octave: the same note again, an octave lower, if the keyboard goes that far down.
      if (spec.bass === 'octave' && bassMidi - 12 >= low)
        notes.unshift({ midi: bassMidi - 12, role: 'root', label: noteText(chord.bass) })
    }
    const text = written[i] as string
    // Numerals that numeralOf can't write back, and steps in another key, are shown as they were written.
    const numeral =
      KEYED_STEP.test(text) || isSpecialNumeral(text)
        ? text.replace(/(^|:)b(?=[IViv])/, '$1♭')
        : chord.bass
          ? // With a bass note under it, the chord's own inversion is not what the ear hears as the bass.
            pc(chord.bass) !== pc(chord.root)
            ? `${numeralOf(chord, key)}/${noteText(chord.bass)}`
            : numeralOf(chord, key)
          : numeralOf(chord, key, v.inversion)
    return {
      notes,
      start: i * beats,
      dur: beats,
      chord: {
        symbol: chordSymbol(chord.bass ? chord : { ...chord, bass: v.inversion ? bass : undefined }),
        numeral,
        name: chordName(chord),
      },
      prompt: numeral,
    }
  })
  // Numerals are written with b and # in data; titles use the real signs.
  const name = spec.numerals.map((n) => n.replace(/^b(?=[IViv])/, '♭').replace(/^#(?=[IViv])/, '♯')).join('–')
  return finish(
    {
      generator: 'progression',
      title: spec.hidden ? `Hear the progression in ${keyName(key)}` : `${name} in ${keyName(key)}`,
      skills: spec.hidden
        ? [`ear.progression.${spec.numerals.join('-')}@${keyId(key)}`]
        : [
            `progression.${spec.numerals.join('-')}@${keyId(key)}`,
            ...(spec.voicing === 'block' ? [] : [`voiceLeading@${keyId(key)}`]),
          ],
      hidden: spec.hidden,
      keyId: keyId(key),
      targets,
      strictness: { octave: spec.voicing === 'block' || spec.hidden ? 'pitchClass' : 'exact' },
    },
    ctx,
  )
}

export { chordTones }
