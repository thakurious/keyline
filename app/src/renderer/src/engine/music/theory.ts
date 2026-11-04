/**
 * Scales, chords and voicing for the music engine. Everything is relative to a tonic (0 to 11) so a piece can be written once
 * and set in any key. Chords go beyond triads: sevenths, suspensions, added notes and slash chords.
 */

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  melodicMinor: [0, 2, 3, 5, 7, 9, 11],
} as const
export type ScaleName = keyof typeof SCALES

/** The scale degree a scale step is, in the scale's own octave: step 0 is the tonic, 7 an octave up. */
export function pitchOf(step: number, tonic: number, scale: ScaleName, base = 60): number {
  const notes = SCALES[scale]
  const octave = Math.floor(step / 7)
  return base + tonic + 12 * octave + (notes[((step % 7) + 7) % 7] as number)
}

/** The scale step (a whole number) nearest a MIDI pitch, and whether the pitch is exactly on the scale. */
export function stepOf(
  midi: number,
  tonic: number,
  scale: ScaleName,
  base = 60,
): { step: number; exact: boolean } {
  let best = 0
  let bestDist = Number.POSITIVE_INFINITY
  for (let s = -21; s <= 35; s++) {
    const d = Math.abs(pitchOf(s, tonic, scale, base) - midi)
    if (d < bestDist) {
      bestDist = d
      best = s
    }
  }
  return { step: best, exact: bestDist === 0 }
}

/** How a scale is named for a player: the key of D minor, D Dorian. */
export const SCALE_LABEL: Record<ScaleName, string> = {
  major: 'major',
  lydian: 'Lydian',
  mixolydian: 'Mixolydian',
  dorian: 'Dorian',
  aeolian: 'minor',
  phrygian: 'Phrygian',
  locrian: 'Locrian',
  harmonicMinor: 'harmonic minor',
  melodicMinor: 'melodic minor',
}

export type Triad = 'maj' | 'min' | 'dim' | 'aug' | 'sus2' | 'sus4'
export type Seventh = 'maj7' | '7' | 'm7' | 'dim7' | 'm7b5' | 'mMaj7'

/** A chord, by the semitones of its root above the tonic. `numeral` is how it was written and how it is shown. */
export interface Chord {
  root: number
  triad: Triad
  seventh?: Seventh
  /** A ninth added to the chord. */
  add9?: boolean
  /** The chord member (3, 5 or 7) that sits in the bass: 3 is first inversion, 5 second. */
  inversion?: 3 | 5 | 7
  numeral: string
}

const BASE: Record<string, number> = { i: 0, ii: 2, iii: 4, iv: 5, v: 7, vi: 9, vii: 11 }
const NUMERAL =
  /^([b#]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(o|ø|\+)?(maj7|mMaj7|7|sus2|sus4|add9)?(?:\/([357]))?$/

/**
 * Reads a Roman numeral: "bVII" is the major chord a whole step below the tonic; lower case is minor; "o" is diminished, "ø"
 * half-diminished, "+" augmented. Then an optional "7", "maj7", "sus2", "sus4" or "add9", and an optional "/3" (first
 * inversion), "/5" or "/7". "V7" is dominant, "ii7" minor seventh, "Imaj7" major seventh, "viiø" half-diminished.
 */
export function parse(text: string): Chord {
  const m = NUMERAL.exec(text)
  if (!m) throw new Error(`Not a numeral: ${text}`)
  const [, accidental, name, mark, ext, inv] = m as unknown as [
    string,
    string,
    string,
    string,
    string,
    string,
  ]
  const root =
    ((BASE[name.toLowerCase()] as number) + (accidental === 'b' ? -1 : accidental === '#' ? 1 : 0) + 12) % 12
  const upper = name === name.toUpperCase()
  let triad: Triad = upper ? 'maj' : 'min'
  let seventh: Seventh | undefined
  if (mark === 'o') triad = 'dim'
  if (mark === 'ø') triad = 'dim'
  if (mark === '+') triad = 'aug'
  if (ext === 'sus2' || ext === 'sus4') triad = ext
  if (ext === '7') seventh = mark === 'o' ? 'dim7' : mark === 'ø' ? 'm7b5' : upper ? '7' : 'm7'
  if (ext === 'maj7') seventh = 'maj7'
  if (ext === 'mMaj7') seventh = 'mMaj7'
  if (mark === 'ø' && !seventh) seventh = 'm7b5'
  return {
    root,
    triad,
    seventh,
    add9: ext === 'add9' || undefined,
    inversion: inv ? (Number(inv) as 3 | 5 | 7) : undefined,
    numeral: text,
  }
}

const THIRD: Record<Triad, number> = { maj: 4, min: 3, dim: 3, aug: 4, sus2: 2, sus4: 5 }
const FIFTH: Record<Triad, number> = { maj: 7, min: 7, dim: 6, aug: 8, sus2: 7, sus4: 7 }
const SEVENTH: Record<Seventh, number> = { maj7: 11, '7': 10, m7: 10, dim7: 9, m7b5: 10, mMaj7: 11 }

/** The notes of a chord as pitch classes relative to the tonic, root first: root, third, fifth, then seventh and ninth. */
export function chordPcs(chord: Chord): number[] {
  const out = [chord.root, chord.root + THIRD[chord.triad], chord.root + FIFTH[chord.triad]]
  if (chord.seventh) out.push(chord.root + SEVENTH[chord.seventh])
  if (chord.add9) out.push(chord.root + 14)
  return out.map((p) => p % 12)
}

/** The pitch class a chord has in its bass: the root, or the inverted member. */
export function bassPc(chord: Chord): number {
  const pcs = chordPcs(chord)
  if (chord.inversion === 3) return pcs[1] as number
  if (chord.inversion === 5) return pcs[2] as number
  if (chord.inversion === 7 && chord.seventh) return pcs[3] as number
  return chord.root
}

/** Whether a MIDI pitch is one of the chord's notes in this tonic. */
export function isChordTone(midi: number, chord: Chord, tonic: number): boolean {
  return chordPcs(chord).includes((((midi - tonic) % 12) + 12) % 12)
}

const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
/** Major keys with flats in their signature: F, B♭, E♭, A♭, D♭, G♭. */
const FLAT_KEYS = new Set([5, 10, 3, 8, 1, 6])
/** How far above its parent major scale's tonic each scale's tonic is, in semitones. */
const PARENT_OFFSET: Record<ScaleName, number> = {
  major: 0,
  dorian: 2,
  phrygian: 4,
  lydian: 5,
  mixolydian: 7,
  aeolian: 9,
  locrian: 11,
  harmonicMinor: 9,
  melodicMinor: 9,
}

/** Whether notes in this key are spelled with flats: D minor and F major are, D major and A minor are not. */
export function usesFlats(tonic: number, scale: ScaleName = 'major'): boolean {
  return FLAT_KEYS.has((((tonic - PARENT_OFFSET[scale]) % 12) + 12) % 12)
}

/** The name of a note, spelled with flats in the flat keys. */
export function pitchName(pc: number, tonic: number, scale: ScaleName = 'major'): string {
  return (usesFlats(tonic, scale) ? FLAT : SHARP)[((pc % 12) + 12) % 12] as string
}

/** "Dm7", "G7", "Cmaj7", "Csus4", "F/A": the chord in the key of `tonic`. */
export function chordName(chord: Chord, tonic: number, scale: ScaleName = 'major'): string {
  // A numeral with a flat in front (bVI) is spelled with a flat whatever the key; one with a sharp, with a sharp.
  const spelled = chord.numeral.startsWith('b') ? FLAT : chord.numeral.startsWith('#') ? SHARP : undefined
  const root = spelled
    ? (spelled[(((tonic + chord.root) % 12) + 12) % 12] as string)
    : pitchName(tonic + chord.root, tonic, scale)
  let suffix = ''
  if (chord.triad === 'min') suffix = 'm'
  else if (chord.triad === 'dim') suffix = chord.seventh === 'm7b5' ? 'ø' : '°'
  else if (chord.triad === 'aug') suffix = '+'
  else if (chord.triad === 'sus2' || chord.triad === 'sus4') suffix = chord.triad
  if (chord.seventh === 'maj7') suffix += chord.triad === 'min' ? 'maj7' : 'maj7'
  else if (chord.seventh === '7' || chord.seventh === 'm7') suffix += '7'
  else if (chord.seventh === 'dim7') suffix = '°7'
  else if (chord.seventh === 'mMaj7') suffix = 'm(maj7)'
  if (chord.add9) suffix += 'add9'
  const bass = chord.inversion ? `/${pitchName(tonic + bassPc(chord), tonic, scale)}` : ''
  return `${root}${suffix}${bass}`
}

export interface VoiceOptions {
  /** How many notes to sound. A four-note chord played by three voices leaves out its fifth. Default: all the chord's notes. */
  voices?: number
  /** Keep the bass note on the chord's own bass (inversions included) at the bottom. */
  bassFirst?: boolean
}

/** The pitch classes a chord sounds when it has only `voices` notes: the fifth goes first, then the root if there is a bass. */
function reduced(chord: Chord, voices: number | undefined): number[] {
  const pcs = chordPcs(chord)
  if (!voices || voices >= pcs.length) return pcs
  const keep = [pcs[0], pcs[1], chord.seventh ? pcs[3] : pcs[2], pcs[2], pcs[4]].filter(
    (p) => p !== undefined,
  ) as number[]
  return [...new Set(keep)].slice(0, voices)
}

/**
 * Voices each chord as close notes between `low` and `high`, moving as little as it can from the chord before: the smooth
 * voice leading of a string pad. Notes are returned lowest first.
 */
export function voiceLead(
  chords: Chord[],
  tonic: number,
  low: number,
  high: number,
  options: VoiceOptions = {},
): number[][] {
  const out: number[][] = []
  for (const chord of chords) {
    const pcs = reduced(chord, options.voices).map((p) => (p + tonic) % 12)
    const bass = options.bassFirst ? (bassPc(chord) + tonic) % 12 : undefined
    const options_: number[][] = []
    for (let inversion = 0; inversion < pcs.length; inversion++) {
      const order = [...pcs.slice(inversion), ...pcs.slice(0, inversion)]
      if (bass !== undefined && order[0] !== bass) continue
      for (let floor = low; floor <= high; floor++) {
        const notes: number[] = []
        let at = floor
        for (const pc of order) {
          while (((at % 12) + 12) % 12 !== pc) at++
          notes.push(at)
          at++
        }
        if (notes[0] === floor && (notes.at(-1) as number) <= high) options_.push(notes)
      }
    }
    if (!options_.length) {
      out.push([])
      continue
    }
    const prev = out.at(-1)
    const cost = (notes: number[]) => {
      if (!prev?.length) return Math.abs((notes[0] as number) - (low + high) / 2)
      // Match each new note to the nearest old one, so a chord that grows or shrinks still moves little.
      return notes.reduce((sum, n) => sum + Math.min(...prev.map((p) => Math.abs(n - p))), 0)
    }
    out.push(
      [...options_].sort(
        (a, b) => cost(a) - cost(b) || (a.at(-1) as number) - (b.at(-1) as number),
      )[0] as number[],
    )
  }
  return out
}

/** The lowest note of a chord's bass at or above `floor`. */
export function bassAbove(chord: Chord, tonic: number, floor: number): number {
  const pc = (bassPc(chord) + tonic) % 12
  return floor + ((((pc - floor) % 12) + 12) % 12)
}

/** The nearest chord tones to a pitch, for fitting a melody note to the harmony. */
export function nearestChordTone(midi: number, chord: Chord, tonic: number): number {
  let best = midi
  let bestDist = Number.POSITIVE_INFINITY
  for (let d = -7; d <= 7; d++) {
    if (isChordTone(midi + d, chord, tonic) && Math.abs(d) < bestDist) {
      best = midi + d
      bestDist = Math.abs(d)
    }
  }
  return best
}
