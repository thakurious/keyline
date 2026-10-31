/**
 * Spelled notes. A note is a letter plus an accidental, so F♯ and G♭ stay different even though they are the
 * same key: every scale and chord in Keyline is spelled the way a musician would write it.
 */

export type Letter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B'

export interface Note {
  letter: Letter
  /** −2 = double flat … +2 = double sharp. */
  acc: number
}

export const LETTERS: Letter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const LETTER_PC: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12
}

export function pc(note: Note): number {
  return mod12(LETTER_PC[note.letter] + note.acc)
}

/** Parses "C", "F#", "F♯", "Bb", "B♭", "Ebb", "Fx", "Cs" (sample-file style). */
export function parseNote(text: string): Note {
  const m = /^([A-Ga-g])(#{1,2}|♯{1,2}|x|𝄪|b{1,2}|♭{1,2}|𝄫|s)?$/.exec(text.trim())
  if (!m) throw new Error(`Not a note name: "${text}"`)
  const letter = (m[1] ?? 'C').toUpperCase() as Letter
  const a = m[2] ?? ''
  let acc = 0
  if (a === 'x' || a === '𝄪') acc = 2
  else if (a === '𝄫') acc = -2
  else if (a.startsWith('#') || a.startsWith('♯') || a === 's') acc = a.length
  else if (a.startsWith('b') || a.startsWith('♭')) acc = -a.length
  return { letter, acc }
}

const ACC_TEXT: Record<number, string> = { [-2]: '𝄫', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪' }

/** "F♯", "B♭", "C". */
export function noteText(note: Note): string {
  return `${note.letter}${ACC_TEXT[note.acc] ?? ''}`
}

/** ASCII form for ids and keys: "F#", "Bb". */
export function noteId(note: Note): string {
  return `${note.letter}${note.acc > 0 ? '#'.repeat(note.acc) : 'b'.repeat(-note.acc)}`
}

export function sameNote(a: Note, b: Note): boolean {
  return a.letter === b.letter && a.acc === b.acc
}

/**
 * The note `steps` letters above `from` that is `semitones` above it: the core of correct spelling.
 * A major 3rd above D is two letters and four semitones up, so it is F♯ and never G♭.
 */
export function transpose(from: Note, steps: number, semitones: number): Note {
  const index = LETTERS.indexOf(from.letter)
  const letter = LETTERS[(((index + steps) % 7) + 7) % 7] as Letter
  const target = mod12(pc(from) + semitones)
  let acc = mod12(target - LETTER_PC[letter])
  if (acc > 6) acc -= 12
  return { letter, acc }
}

/** MIDI number of a spelled note in a scientific octave (C4 = 60). B♯3 is 60, C♭4 is 59. */
export function toMidi(note: Note, octave: number): number {
  return (octave + 1) * 12 + LETTER_PC[note.letter] + note.acc
}

/** The lowest MIDI note at or above `min` with this note's pitch class. */
export function midiAtOrAbove(note: Note, min: number): number {
  return min + mod12(pc(note) - mod12(min))
}
