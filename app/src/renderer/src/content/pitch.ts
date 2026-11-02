import type { PassageNote } from '@/engine/generators/spec'

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** A note by scientific pitch name, C4 being middle C (MIDI 60): "F#3", "Bb2". */
export function pitch(name: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name)
  if (!m) throw new Error(`Not a pitch: ${name}`)
  const [, letter = 'C', acc, octave = '4'] = m
  return 12 * (Number(octave) + 1) + (PC[letter] ?? 0) + (acc === '#' ? 1 : acc === 'b' ? -1 : 0)
}

/** One chord, held for a bar, written in the register it must sound in. */
export function chordAt(names: string[], start = 0, dur = 4): PassageNote[] {
  return names.map((n) => ({ midi: pitch(n), start, dur }))
}
