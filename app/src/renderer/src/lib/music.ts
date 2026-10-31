/** Small pitch helpers for drawing keyboards. The full theory engine comes later. */

export type NoteRole = 'root' | 'third' | 'fifth' | 'seventh' | 'ext' | 'melody'

/**
 * How the user's DAW names middle C (MIDI 60).
 * 3 = Ableton, Logic, Cubase · 4 = scientific pitch · 5 = FL Studio.
 */
export type MiddleC = 3 | 4 | 5

const SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const
const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10])

// Black-key centre offset from the boundary of the white keys around it, in white-key widths.
// Real keyboards place the black keys off-centre so three white keys and two black keys share a span.
const BLACK_SHIFT: Record<number, number> = { 1: -0.08, 3: 0.08, 6: -0.1, 8: 0, 10: 0.1 }

export function pitchClass(midi: number): number {
  return ((midi % 12) + 12) % 12
}

export function isBlack(midi: number): boolean {
  return BLACK_PITCH_CLASSES.has(pitchClass(midi))
}

const LETTER_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/**
 * Parses scientific note names as used by sample files: "C4" (= 60), "Cs4" or "C#4" (sharp), "Bb3".
 * Returns undefined for anything else.
 */
export function parseNoteName(name: string): number | undefined {
  const m = /^([A-Ga-g])(s|#|b)?(-?\d)$/.exec(name.trim())
  if (!m) return undefined
  const [, letter = 'C', accidental, octave = '0'] = m
  const pc =
    (LETTER_PC[letter.toUpperCase()] ?? 0) +
    (accidental === 's' || accidental === '#' ? 1 : accidental === 'b' ? -1 : 0)
  return (Number(octave) + 1) * 12 + pc
}

export function noteName(midi: number, middleC: MiddleC = 3): string {
  const octave = Math.floor(midi / 12) - (middleC === 5 ? 0 : middleC === 4 ? 1 : 2)
  return `${SHARP_NAMES[pitchClass(midi)]}${octave}`
}

export interface KeyGeometry {
  midi: number
  black: boolean
  /** Left edge, in % of the keyboard width. */
  left: number
  /** Width, in % of the keyboard width. */
  width: number
}

/**
 * Positions of every key from `low` to `high` inclusive. Both ends should be white keys;
 * a black end is widened to the neighbouring white key.
 */
export function keyLayout(low: number, high: number): KeyGeometry[] {
  const lo = isBlack(low) ? low - 1 : low
  const hi = isBlack(high) ? high + 1 : high
  let whiteCount = 0
  for (let m = lo; m <= hi; m++) if (!isBlack(m)) whiteCount++

  const whiteWidth = 100 / whiteCount
  const blackWidth = whiteWidth * 0.6
  const keys: KeyGeometry[] = []
  let whiteIndex = -1
  for (let m = lo; m <= hi; m++) {
    if (!isBlack(m)) {
      whiteIndex++
      keys.push({ midi: m, black: false, left: whiteIndex * whiteWidth, width: whiteWidth })
    } else {
      const centre = (whiteIndex + 1 + (BLACK_SHIFT[pitchClass(m)] ?? 0)) * whiteWidth
      keys.push({ midi: m, black: true, left: centre - blackWidth / 2, width: blackWidth })
    }
  }
  return keys
}

/** CSS colour variable for each harmonic role. */
export const ROLE_COLOR: Record<NoteRole, string> = {
  root: 'var(--color-note-root)',
  third: 'var(--color-note-third)',
  fifth: 'var(--color-note-fifth)',
  seventh: 'var(--color-note-seventh)',
  ext: 'var(--color-note-ext)',
  melody: 'var(--color-note-melody)',
}
