import type { NoteRole } from '@/lib/music'
import { midiAtOrAbove, type Note, noteText, pc, transpose } from './note'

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
} satisfies Record<string, { tones: Tone[]; suffix: string; name: string }>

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
  const base = `${noteText(chord.root)}${QUALITIES[chord.quality].suffix}`
  return chord.bass && pc(chord.bass) !== pc(chord.root) ? `${base}/${noteText(chord.bass)}` : base
}

export function chordName(chord: Chord): string {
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
