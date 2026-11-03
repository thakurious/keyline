/** Where an instrument sounds, as MIDI notes (middle C is 60). From the table in the Instrument Ranges chapter. */
export interface RangeCard {
  /** The lowest and highest practical sounding notes. */
  full: [number, number]
  /** Where it sounds best; absent when the chapter gives none. */
  comfortable?: [number, number]
  /** One line on what the range means in practice. */
  note: string
}

const NOTE = /^([A-G])([♭♯]?)(-?\d)$/
const SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** "B♭3" as 58, "E1" as 28. */
export function midiOf(name: string): number {
  const m = NOTE.exec(name)
  if (!m) throw new Error(`Not a note: ${name}`)
  const [, letter, accidental, octave] = m
  return (
    12 * (Number(octave) + 1) +
    (SEMITONE[letter as string] as number) +
    (accidental === '♯' ? 1 : accidental === '♭' ? -1 : 0)
  )
}

const r = (full: [string, string], comfortable: [string, string] | undefined, note: string): RangeCard => ({
  full: [midiOf(full[0]), midiOf(full[1])],
  comfortable: comfortable && [midiOf(comfortable[0]), midiOf(comfortable[1])],
  note,
})

const PICCOLO = r(['D5', 'C8'], ['D5', 'A7'], 'Sounds an octave higher than written. Bright and piercing.')
const FLUTE = r(
  ['C4', 'D7'],
  ['D4', 'A6'],
  'The low octave is beautiful and quiet, and vanishes under almost any accompaniment.',
)
const OBOE = r(['B♭3', 'A6'], ['D4', 'E6'], 'Penetrating, and hard to bury.')
const CLARINET = r(
  ['D3', 'B♭6'],
  ['E3', 'G6'],
  'Three distinct registers: low, weak in the middle, brilliant on top.',
)
const BASSOON = r(['B♭1', 'E♭5'], ['C2', 'C5'], 'Warm, and slow in fast passages.')
const HORN = r(['B1', 'F5'], ['C3', 'C5'], 'Blends with everything.')
const TRUMPET = r(['E3', 'D6'], ['G3', 'B♭5'], 'Tires quickly at the top.')
const TROMBONE = r(['E2', 'F5'], ['G2', 'B♭4'], 'A true glissando is available.')
const TUBA = r(['D1', 'F4'], ['F1', 'F3'], 'The floor of the orchestra.')
const VIOLIN = r(['G3', 'A7'], ['G3', 'E6'], 'The soprano voice of the strings.')
const VIOLA = r(['C3', 'E6'], ['C3', 'A5'], 'The inner warmth.')
const CELLO = r(['C2', 'C6'], ['C2', 'E5'], 'The closest to the human voice.')
const BASS = r(
  ['E1', 'G4'],
  ['E1', 'G3'],
  'Sounds an octave below written, and is felt more than heard at the bottom.',
)
const HARP = r(['C♭1', 'G♭7'], undefined, 'Seven pitch classes at a time, set by the pedals.')
const STRINGS = r(['E1', 'A7'], ['C2', 'E6'], 'Basses to violins: the widest section in the orchestra.')
const CELESTA = r(
  ['C4', 'C8'],
  ['C5', 'E7'],
  'Sounds an octave above its written pitch: a bright, glassy top line.',
)
const GLOCKENSPIEL = r(
  ['G5', 'C8'],
  ['C6', 'G7'],
  'Sounds two octaves above written; it rings, so keep the notes sparse.',
)
const CHOIR = r(['E2', 'C6'], ['G2', 'A5'], 'Bass to soprano, four voices.')

/** Range cards by instrument id. Pianos, organs, percussion and world instruments have none. */
export const RANGES: Record<string, RangeCard> = {
  piccolo: PICCOLO,
  'flute-vsco': FLUTE,
  'flute-stac': FLUTE,
  flute: FLUTE,
  oboe: OBOE,
  'oboe-stac': OBOE,
  'clarinet-vsco': CLARINET,
  'clarinet-stac': CLARINET,
  clarinet: CLARINET,
  bassoon: BASSOON,
  'horn-vsco': HORN,
  'horn-muted': HORN,
  'french-horn': HORN,
  'trumpet-vsco': TRUMPET,
  'trumpet-muted': TRUMPET,
  'trumpet-harmon': TRUMPET,
  trumpet: TRUMPET,
  trombone: TROMBONE,
  tuba: TUBA,
  violins: VIOLIN,
  'solo-violin': VIOLIN,
  violin: VIOLIN,
  violas: VIOLA,
  cellos: CELLO,
  cello: CELLO,
  basses: BASS,
  contrabass: BASS,
  'harp-vsco': HARP,
  'concert-harp': HARP,
  harp: HARP,
  'string-orchestra': STRINGS,
  strings: STRINGS,
  'strings-pizz': STRINGS,
  'strings-trem': STRINGS,
  'strings-spic': STRINGS,
  choir: CHOIR,
  celesta: CELESTA,
  glockenspiel: GLOCKENSPIEL,
}
