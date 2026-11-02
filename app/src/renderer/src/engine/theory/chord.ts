import type { NoteRole } from '@/lib/music'
import { midiAtOrAbove, type Note, noteText, parseNote, pc, transpose } from './note'

/** A chord tone: how many letters and semitones above the root, its role and its degree label. */
interface Tone {
  steps: number
  semitones: number
  role: NoteRole
  label: string
}

const R: Tone = { steps: 0, semitones: 0, role: 'root', label: 'R' }
const M3: Tone = { steps: 2, semitones: 4, role: 'third', label: '3' }
const m3: Tone = { steps: 2, semitones: 3, role: 'third', label: '♭3' }
const P5: Tone = { steps: 4, semitones: 7, role: 'fifth', label: '5' }
const d5: Tone = { steps: 4, semitones: 6, role: 'fifth', label: '♭5' }
const A5: Tone = { steps: 4, semitones: 8, role: 'fifth', label: '♯5' }
const m7: Tone = { steps: 6, semitones: 10, role: 'seventh', label: '♭7' }
const M7: Tone = { steps: 6, semitones: 11, role: 'seventh', label: '7' }
const d7: Tone = { steps: 6, semitones: 9, role: 'seventh', label: '𝄫7' }
const M2: Tone = { steps: 1, semitones: 2, role: 'ext', label: '2' }
const P4: Tone = { steps: 3, semitones: 5, role: 'ext', label: '4' }
const M6: Tone = { steps: 5, semitones: 9, role: 'ext', label: '6' }
const M9: Tone = { steps: 1, semitones: 2, role: 'ext', label: '9' }
const m9: Tone = { steps: 1, semitones: 1, role: 'ext', label: '♭9' }
const A9: Tone = { steps: 1, semitones: 3, role: 'ext', label: '♯9' }
const P11: Tone = { steps: 3, semitones: 5, role: 'ext', label: '11' }
const A11: Tone = { steps: 3, semitones: 6, role: 'ext', label: '♯11' }
const M13: Tone = { steps: 5, semitones: 9, role: 'ext', label: '13' }
const A4: Tone = { steps: 3, semitones: 6, role: 'ext', label: '♯4' }
const A6: Tone = { steps: 5, semitones: 10, role: 'ext', label: '♯6' }
// Tones that only the polychords and quartal chords use.
const m7up: Tone = { steps: 6, semitones: 10, role: 'seventh', label: '♭7' }
// The C♯ of an F♯ triad over C: spelled C♯, the letter after B, never D♭.
const m9up: Tone = { steps: 7, semitones: 13, role: 'ext', label: '♭9' }
const m10: Tone = { steps: 2, semitones: 3, role: 'ext', label: '♭10' }

/** Chord qualities with their tones, the suffix used in chord symbols, and a plain name. */
export const QUALITIES = {
  major: { tones: [R, M3, P5], suffix: '', name: 'major' },
  minor: { tones: [R, m3, P5], suffix: 'm', name: 'minor' },
  dim: { tones: [R, m3, d5], suffix: '°', name: 'diminished' },
  aug: { tones: [R, M3, A5], suffix: '+', name: 'augmented' },
  sus2: { tones: [R, M2, P5], suffix: 'sus2', name: 'suspended second' },
  sus4: { tones: [R, P4, P5], suffix: 'sus4', name: 'suspended fourth' },
  power: { tones: [R, P5], suffix: '5', name: 'open fifth' },
  maj7: { tones: [R, M3, P5, M7], suffix: 'maj7', name: 'major seventh' },
  m7: { tones: [R, m3, P5, m7], suffix: 'm7', name: 'minor seventh' },
  dom7: { tones: [R, M3, P5, m7], suffix: '7', name: 'dominant seventh' },
  m7b5: { tones: [R, m3, d5, m7], suffix: 'm7♭5', name: 'half-diminished seventh' },
  dim7: { tones: [R, m3, d5, d7], suffix: '°7', name: 'diminished seventh' },
  mMaj7: { tones: [R, m3, P5, M7], suffix: 'm(maj7)', name: 'minor-major seventh' },
  '7sus4': { tones: [R, P4, P5, m7], suffix: '7sus4', name: 'seventh suspended fourth' },
  // The 9th is listed second so close voicings come out as the keyboard cluster R–9–3–5 (C D E G).
  add9: { tones: [R, M9, M3, P5], suffix: 'add9', name: 'added ninth' },
  madd9: { tones: [R, M9, m3, P5], suffix: 'm(add9)', name: 'minor added ninth' },
  six: { tones: [R, M3, P5, M6], suffix: '6', name: 'major sixth' },
  m6: { tones: [R, m3, P5, M6], suffix: 'm6', name: 'minor sixth' },
  // Extended chords, voiced the way a pianist plays them: the fifth (and the eleventh in a thirteenth) is left out,
  // and a dominant eleventh has no third. Every one stacks upwards in the order listed.
  maj9: { tones: [R, M3, P5, M7, M9], suffix: 'maj9', name: 'major ninth' },
  dom9: { tones: [R, M3, P5, m7, M9], suffix: '9', name: 'dominant ninth' },
  m9: { tones: [R, m3, P5, m7, M9], suffix: 'm9', name: 'minor ninth' },
  dom11: { tones: [R, P5, m7, M9, P11], suffix: '11', name: 'dominant eleventh' },
  m11: { tones: [R, m3, P5, m7, M9, P11], suffix: 'm11', name: 'minor eleventh' },
  maj13: { tones: [R, M3, M7, M9, M13], suffix: 'maj13', name: 'major thirteenth' },
  dom13: { tones: [R, M3, m7, M9, M13], suffix: '13', name: 'dominant thirteenth' },
  m13: { tones: [R, m3, m7, M9, M13], suffix: 'm13', name: 'minor thirteenth' },
  // Altered dominants: a dominant seventh with the fifth or ninth moved.
  dom7b9: { tones: [R, M3, P5, m7, m9], suffix: '7♭9', name: 'dominant seventh flat nine' },
  dom7s9: { tones: [R, M3, P5, m7, A9], suffix: '7♯9', name: 'dominant seventh sharp nine' },
  dom7s5: { tones: [R, M3, A5, m7], suffix: '7♯5', name: 'dominant seventh sharp five' },
  dom7b5: { tones: [R, M3, d5, m7], suffix: '7♭5', name: 'dominant seventh flat five' },
  // Stacked fourths, with no third to say major or minor.
  quartal3: { tones: [R, P4, m7], suffix: 'quartal', name: 'quartal chord (three notes)' },
  quartal4: { tones: [R, P4, m7, m10], suffix: 'quartal4', name: 'quartal chord (four notes)' },
  // Augmented sixths, written on the flat sixth of the key, which is their bass: the sixth to the sharp fourth above it.
  it6: { tones: [R, M3, A6], suffix: ' It+6', name: 'Italian augmented sixth' },
  fr6: { tones: [R, M3, A4, A6], suffix: ' Fr+6', name: 'French augmented sixth' },
  ger6: { tones: [R, M3, P5, A6], suffix: ' Ger+6', name: 'German augmented sixth' },
  // Polychords: a major triad on the root with a second major triad over it, written upper|lower (see POLYCHORDS).
  polyWhole: {
    tones: [R, M3, P5, M9, A11, M13],
    suffix: '|',
    name: 'polychord',
  },
  polyFlat7: {
    tones: [R, M3, P5, m7up, M9, P11],
    suffix: '|',
    name: 'polychord',
  },
  polyTritone: {
    tones: [R, M3, P5, m7up, m9up, A11],
    suffix: '|',
    name: 'polychord',
  },
} satisfies Record<string, { tones: Tone[]; suffix: string; name: string }>

/** Polychords: where the second major triad's root sits above the root of the chord, in letters and semitones. */
const POLYCHORDS: Partial<Record<Quality, { steps: number; semitones: number }>> = {
  polyWhole: { steps: 1, semitones: 2 },
  polyFlat7: { steps: 6, semitones: 10 },
  polyTritone: { steps: 3, semitones: 6 },
}

export type Quality = keyof typeof QUALITIES

export interface ChordTone {
  note: Note
  role: NoteRole
  label: string
}

export interface Chord {
  root: Note
  quality: Quality
  /** Optional bass note for slash chords (C/E); undefined means the root. */
  bass?: Note
  /** An inversion the chord is always played in (N6, the Neapolitan sixth); undefined lets voice-leading choose. */
  inversion?: number
}

export function chordTones(chord: Chord): ChordTone[] {
  return QUALITIES[chord.quality].tones.map((t) => ({
    note: transpose(chord.root, t.steps, t.semitones),
    role: t.role,
    label: t.label,
  }))
}

/** "Dm7", "F♯°", "C/E". */
export function chordSymbol(chord: Chord): string {
  const upper = polychordUpper(chord)
  if (upper) return `${noteText(upper)}|${noteText(chord.root)}`
  const base = `${noteText(chord.root)}${QUALITIES[chord.quality].suffix}`
  return chord.bass && pc(chord.bass) !== pc(chord.root) ? `${base}/${noteText(chord.bass)}` : base
}

/** The root of the upper triad of a polychord, or undefined for any other chord. */
export function polychordUpper(chord: Chord): Note | undefined {
  const over = POLYCHORDS[chord.quality]
  return over ? transpose(chord.root, over.steps, over.semitones) : undefined
}

export function chordName(chord: Chord): string {
  const upper = polychordUpper(chord)
  if (upper) return `${noteText(upper)} major over ${noteText(chord.root)} major`
  return `${noteText(chord.root)} ${QUALITIES[chord.quality].name}`
}

export interface VoicedNote {
  midi: number
  note: Note
  role: NoteRole
  label: string
}

/**
 * Close-position voicing with the chosen tone in the bass (0 = root position, 1 = first inversion …), built upwards
 * from the lowest MIDI note at or above `floor`.
 */
export function voiceClose(chord: Chord, inversion: number, floor: number): VoicedNote[] {
  const tones = chordTones(chord)
  const n = tones.length
  const rotated = tones.map((_, i) => tones[(i + inversion) % n] as ChordTone)
  const voiced: VoicedNote[] = []
  let previous = floor - 1
  for (const t of rotated) {
    const midi = midiAtOrAbove(t.note, previous + 1)
    voiced.push({ midi, note: t.note, role: t.role, label: t.label })
    previous = midi
  }
  return voiced
}

/** How many inversions a chord has (triads 2, sevenths 3). */
export function inversionCount(quality: Quality): number {
  return QUALITIES[quality].tones.length - 1
}

export const INVERSION_NAME = ['root position', 'first inversion', 'second inversion', 'third inversion']

/** Ways chord symbols are written, longest first so "m7♭5" wins over "m7" and "m". */
const SUFFIXES: [string, Quality][] = (
  [
    ['m(maj7)', 'mMaj7'],
    ['mMaj7', 'mMaj7'],
    ['quartal4', 'quartal4'],
    ['quartal', 'quartal3'],
    ['maj13', 'maj13'],
    ['maj9', 'maj9'],
    ['m13', 'm13'],
    ['m11', 'm11'],
    ['m9', 'm9'],
    ['13', 'dom13'],
    ['11', 'dom11'],
    ['9', 'dom9'],
    ['7♭9', 'dom7b9'],
    ['7b9', 'dom7b9'],
    ['7♯9', 'dom7s9'],
    ['7#9', 'dom7s9'],
    ['7♯5', 'dom7s5'],
    ['7#5', 'dom7s5'],
    ['7♭5', 'dom7b5'],
    ['7b5', 'dom7b5'],
    ['m(add9)', 'madd9'],
    ['madd9', 'madd9'],
    ['m7♭5', 'm7b5'],
    ['m7b5', 'm7b5'],
    ['ø7', 'm7b5'],
    ['ø', 'm7b5'],
    ['7sus4', '7sus4'],
    ['maj7', 'maj7'],
    ['Maj7', 'maj7'],
    ['Δ7', 'maj7'],
    ['M7', 'maj7'],
    ['Δ', 'maj7'],
    ['dim7', 'dim7'],
    ['°7', 'dim7'],
    ['o7', 'dim7'],
    ['add9', 'add9'],
    ['sus2', 'sus2'],
    ['sus4', 'sus4'],
    ['sus', 'sus4'],
    ['min', 'minor'],
    ['dim', 'dim'],
    ['aug', 'aug'],
    ['m7', 'm7'],
    ['m6', 'm6'],
    ['°', 'dim'],
    ['o', 'dim'],
    ['+', 'aug'],
    ['7', 'dom7'],
    ['6', 'six'],
    ['5', 'power'],
    ['m', 'minor'],
    ['', 'major'],
  ] as [string, Quality][]
).sort((a, b) => b[0].length - a[0].length)

/** Reads a chord symbol: "Dm7", "F♯°", "B♭maj7", "Csus4", "C/E". Undefined if it isn't one. */
export function parseChordSymbol(text: string): Chord | undefined {
  const m = /^([A-G](?:♯|♭|#|b)?)(.*?)(?:\/([A-G](?:♯|♭|#|b)?))?$/.exec(text.trim())
  if (!m) return undefined
  const suffix = m[2] ?? ''
  const match = SUFFIXES.find(([s]) => s === suffix)
  if (!match) return undefined
  try {
    return {
      root: parseNote(m[1] ?? ''),
      quality: match[1],
      bass: m[3] ? parseNote(m[3]) : undefined,
    }
  } catch {
    return undefined
  }
}
