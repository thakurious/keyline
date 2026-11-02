import { isBlack } from '@/lib/music'
import { LETTERS, mod12, type Note, parseNote, pc, transpose } from './note'

/** Seven-note scales, as semitones above the tonic for each of the seven degrees. */
export const SEVEN_NOTE: Record<string, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  naturalMinor: [0, 2, 3, 5, 7, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  melodicMinor: [0, 2, 3, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
  phrygianDominant: [0, 1, 4, 5, 7, 8, 10],
}

/** Scales that are a subset of a seven-note scale keep that scale's spelling. */
const SUBSETS: Record<string, { parent: string; degrees: number[] }> = {
  majorPentatonic: { parent: 'major', degrees: [1, 2, 3, 5, 6] },
  minorPentatonic: { parent: 'naturalMinor', degrees: [1, 3, 4, 5, 7] },
}

/**
 * Scales that are not seven notes and not a subset of one: a letter step and a number of semitones for each note.
 * Blues is the minor pentatonic with the flat fifth; whole-tone and octatonic (whole step first, then half step)
 * are symmetrical, so they take whichever spelling reads best.
 */
const OTHER: Record<string, [number, number][]> = {
  blues: [
    [0, 0],
    [2, 3],
    [3, 5],
    [4, 6],
    [4, 7],
    [6, 10],
  ],
  wholeTone: [
    [0, 0],
    [1, 2],
    [2, 4],
    [3, 6],
    [4, 8],
    [6, 10],
  ],
  octatonic: [
    [0, 0],
    [1, 2],
    [2, 3],
    [3, 5],
    [4, 6],
    [5, 8],
    [5, 9],
    [6, 11],
  ],
}

export type ScaleName = keyof typeof SEVEN_NOTE | keyof typeof SUBSETS | keyof typeof OTHER

export const SCALE_LABEL: Record<ScaleName, string> = {
  major: 'major',
  naturalMinor: 'natural minor',
  harmonicMinor: 'harmonic minor',
  melodicMinor: 'melodic minor',
  dorian: 'Dorian',
  phrygian: 'Phrygian',
  lydian: 'Lydian',
  mixolydian: 'Mixolydian',
  locrian: 'Locrian',
  majorPentatonic: 'major pentatonic',
  minorPentatonic: 'minor pentatonic',
  phrygianDominant: 'Phrygian dominant',
  blues: 'blues',
  wholeTone: 'whole-tone',
  octatonic: 'octatonic',
}

export interface ScaleDegree {
  /** 1 to 7, the degree in the parent seven-note scale; the position in the scale for blues, whole-tone and octatonic. */
  degree: number
  note: Note
}

/** The notes of a scale, one per letter, spelled from the tonic. */
export function scaleDegrees(tonic: Note, name: ScaleName): ScaleDegree[] {
  const subset = SUBSETS[name]
  if (subset) {
    const parent = scaleDegrees(tonic, subset.parent as ScaleName)
    return parent.filter((d) => subset.degrees.includes(d.degree))
  }
  const other = OTHER[name]
  if (other) return otherDegrees(tonic, other)
  const steps = SEVEN_NOTE[name]
  if (!steps) throw new Error(`Unknown scale: ${name}`)
  return steps.map((semitones, i) => ({ degree: i + 1, note: transpose(tonic, i, semitones) }))
}

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

/**
 * Spelled by letter where that stays within single sharps and flats (C whole-tone is C D E F♯ G♯ B♭). From a tonic
 * where it would need a double sharp or flat, each note takes its plain sharp or flat name, flats from F and the
 * flat keys, sharps from the rest.
 */
function otherDegrees(tonic: Note, shape: [number, number][]): ScaleDegree[] {
  const byLetter = shape.map(([steps, semitones], i) => ({
    degree: i + 1,
    note: transpose(tonic, steps, semitones),
  }))
  if (byLetter.every((d) => Math.abs(d.note.acc) <= 1)) return byLetter
  const names = tonic.acc < 0 || (tonic.letter === 'F' && tonic.acc === 0) ? FLAT_NAMES : SHARP_NAMES
  return shape.map(([, semitones], i) => ({
    degree: i + 1,
    note: parseNote(names[mod12(pc(tonic) + semitones)] as string),
  }))
}

export function scaleNotes(tonic: Note, name: ScaleName): Note[] {
  return scaleDegrees(tonic, name).map((d) => d.note)
}

// ---------------------------------------------------------------- Fingering

/** The right hand's repeating pattern: thumb, 2, 3, thumb, 2, 3, 4. Every standard scale fingering is a turn of it. */
const RH_CYCLE = [1, 2, 3, 1, 2, 3, 4]

/**
 * Right-hand fingering for one octave of a seven-note scale, ascending (8 notes, tonic to tonic).
 *
 * The rules are the ones taught at the keyboard:
 * 1. the thumb never plays a black key;
 * 2. when the tonic is white, start on the thumb with the 1-2-3 group first if possible;
 * 3. otherwise, put the thumb straight after the black keys, where it tucks under most easily;
 * 4. the top note takes the next finger in line rather than going back to the thumb.
 * A scale that would start on finger 4 starts on 2 instead (B♭ major).
 */
export function rightHandFingering(tonic: Note, name: ScaleName): number[] | undefined {
  const notes = scaleNotes(tonic, name)
  if (notes.length !== 7) return undefined
  const black = notes.map((n) => isBlack(pc(n)))

  const candidates = RH_CYCLE.map((_, r) => notes.map((__, i) => RH_CYCLE[(i + r) % 7] as number)).filter(
    (fingers) => fingers.every((f, i) => f !== 1 || !black[i]),
  )
  if (!candidates.length) return undefined

  const score = (fingers: number[]) => {
    let s = 0
    if (!black[0] && fingers[0] === 1) s += 100
    if (!black[0] && fingers[0] === 1 && fingers[3] === 1) s += 10
    fingers.forEach((f, i) => {
      if (f === 1 && i > 0 && black[i - 1]) s += 5
    })
    return s
  }
  const best = [...candidates].sort((a, b) => score(b) - score(a))[0] as number[]
  const first = best[0] === 4 ? 2 : (best[0] as number)
  const top = (best[6] as number) + 1
  return [first, ...best.slice(1), top]
}

/**
 * Right-hand fingering for a run of `octaves` octaves, ascending (7 × octaves + 1 notes).
 * Inside the run the cycle simply continues; only the first and last notes are special.
 */
export function rightHandFingeringRun(tonic: Note, name: ScaleName, octaves: number): number[] | undefined {
  const one = rightHandFingering(tonic, name)
  if (!one) return undefined
  // The cycle as it runs in the middle of a scale: the octave fingering without its special first and last notes.
  const cycle = [one[0] === 2 && one[1] === 1 ? 4 : (one[0] as number), ...one.slice(1, 7)]
  const run = Array.from({ length: 7 * octaves }, (_, i) => cycle[i % 7] as number)
  run[0] = one[0] as number
  return [...run, (run.at(-1) as number) + 1]
}

/**
 * Left-hand fingering, ascending. Only the common 5-4-3-2-1-3-2-1 pattern is generated, for scales where both
 * thumbs fall on white keys (C, G, D, A, E majors and most white-key minors). Other keys return undefined rather
 * than guess: an exercise then shows no finger numbers for the left hand.
 */
export function leftHandFingering(tonic: Note, name: ScaleName, octaves = 1): number[] | undefined {
  const notes = scaleNotes(tonic, name)
  if (notes.length !== 7) return undefined
  const cycle = [4, 3, 2, 1, 3, 2, 1]
  const pattern = [5, ...Array.from({ length: 7 * octaves }, (_, i) => cycle[i % 7] as number)]
  const withTop = Array.from({ length: pattern.length }, (_, i) => notes[i % 7] as Note)
  const thumbsWhite = pattern.every((f, i) => f !== 1 || !isBlack(pc(withTop[i] as Note)))
  const startWhite = !isBlack(pc(notes[0] as Note))
  return thumbsWhite && startWhite ? pattern : undefined
}

/** Semitones from the tonic for each degree; used by melodies and generators. */
export function degreeSemitones(name: ScaleName): number[] {
  const subset = SUBSETS[name]
  if (subset) {
    const parent = SEVEN_NOTE[subset.parent] ?? []
    return subset.degrees.map((d) => parent[d - 1] ?? 0)
  }
  return SEVEN_NOTE[name] ?? OTHER[name]?.map(([, semitones]) => semitones) ?? []
}

/** Letter index distance, for spelling a note `degree` steps above a tonic. */
export function letterSteps(tonic: Note, note: Note): number {
  return mod12(LETTERS.indexOf(note.letter) - LETTERS.indexOf(tonic.letter)) % 7
}
