/**
 * Tracking the keyboard's octave buttons.
 *
 * MIDI never says "the player pressed octave up". It just starts sending notes 12 semitones higher.
 * So we keep the calibrated range (where the keys are at octave 0) and, whenever a note arrives that
 * couldn't come from the current shift, move to the nearest shift that explains it.
 */
export function inferOctaveShift(note: number, range: [number, number], current: number): number {
  const [low, high] = range
  const fits = (shift: number) => note >= low + 12 * shift && note <= high + 12 * shift
  if (fits(current)) return current
  // Search outwards from the current shift so the smallest change wins.
  for (let step = 1; step <= 10; step++) {
    if (fits(current + step)) return current + step
    if (fits(current - step)) return current - step
  }
  return current
}

/** Converts a played note back to the physical key it came from (as if the shift were 0). */
export function toPhysical(note: number, shift: number): number {
  return note - 12 * shift
}
