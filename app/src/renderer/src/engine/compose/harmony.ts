/** The scales the composer works in, as semitones above the tonic. */
export const MODES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
} as const
export type ModeName = keyof typeof MODES

export type Quality = 'maj' | 'min' | 'dim'

/** A triad, by its root in semitones above the tonic. */
export interface Chord {
  /** 0 to 11, relative to the tonic. */
  root: number
  quality: Quality
  /** The numeral it was written as: "bVII", "vi". */
  numeral: string
}

const BASE: Record<string, number> = { i: 0, ii: 2, iii: 4, iv: 5, v: 7, vi: 9, vii: 11 }
const NUMERAL = /^([b#]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(o?)$/

/** "bVII" is the major chord a whole step below the tonic; lower case is minor, a trailing "o" diminished. */
export function parseNumeral(text: string): Chord {
  const m = NUMERAL.exec(text)
  if (!m) throw new Error(`Not a numeral: ${text}`)
  const [, accidental, name, dim] = m as unknown as [string, string, string, string]
  const root = (BASE[name.toLowerCase()] as number) + (accidental === 'b' ? -1 : accidental === '#' ? 1 : 0)
  const upper = name === name.toUpperCase()
  return { root: (root + 12) % 12, quality: dim ? 'dim' : upper ? 'maj' : 'min', numeral: text }
}

/** The three notes of a chord as pitch classes relative to the tonic. */
export function chordPcs(chord: Chord): number[] {
  const third = chord.quality === 'maj' ? 4 : 3
  const fifth = chord.quality === 'dim' ? 6 : 7
  return [chord.root, (chord.root + third) % 12, (chord.root + fifth) % 12]
}

const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
const FLAT_TONICS = new Set([5, 10, 3, 8, 1, 6])

/** The name of a note, spelled with flats in the flat keys. */
export function pitchName(pc: number, tonic: number): string {
  return (FLAT_TONICS.has(tonic) ? FLAT : SHARP)[((pc % 12) + 12) % 12] as string
}

/** "Dm" or "B♭": the chord in the key of `tonic` (0 to 11). */
export function chordName(chord: Chord, tonic: number): string {
  const suffix = chord.quality === 'min' ? 'm' : chord.quality === 'dim' ? '°' : ''
  return `${pitchName(tonic + chord.root, tonic)}${suffix}`
}

/** A pitch as scale steps: step 0 is the tonic at middle C's octave, 7 an octave up. */
export function pitchOf(step: number, tonic: number, mode: ModeName): number {
  const scale = MODES[mode]
  const octave = Math.floor(step / 7)
  return 60 + tonic + 12 * octave + (scale[((step % 7) + 7) % 7] as number)
}

/** Whether a MIDI pitch is one of the chord's notes. */
export function isChordTone(midi: number, chord: Chord, tonic: number): boolean {
  return chordPcs(chord).includes((((midi - tonic) % 12) + 12) % 12)
}

/**
 * Voices each chord as three close notes between `low` and `high`, moving as little as it can from the one before:
 * the smooth voice-leading of a string pad.
 */
export function voiceLead(chords: Chord[], tonic: number, low: number, high: number): number[][] {
  const out: number[][] = []
  for (const chord of chords) {
    const pcs = chordPcs(chord).map((p) => (p + tonic) % 12)
    const options: number[][] = []
    for (let inversion = 0; inversion < 3; inversion++) {
      const order = [...pcs.slice(inversion), ...pcs.slice(0, inversion)]
      for (let floor = low; floor <= high; floor++) {
        const notes: number[] = []
        let at = floor
        for (const pc of order) {
          while (((at % 12) + 12) % 12 !== pc) at++
          notes.push(at)
          at++
        }
        if (notes[0] === floor && (notes.at(-1) as number) <= high) options.push(notes)
      }
    }
    const prev = out.at(-1)
    const cost = (notes: number[]) =>
      prev
        ? notes.reduce((sum, n, i) => sum + Math.abs(n - (prev[i] as number)), 0)
        : Math.abs((notes[0] as number) - (low + high) / 2)
    const best = options.sort((a, b) => cost(a) - cost(b) || (a.at(-1) as number) - (b.at(-1) as number))[0]
    out.push(best ?? [])
  }
  return out
}
