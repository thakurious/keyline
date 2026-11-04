/**
 * Time in the engine is in beats (a quarter note is one beat), snapped to a grid of 48 steps a beat. 48 divides by 2, 3, 4,
 * 6, 8 and 12, so straight sixteenths, triplets and sextuplets all land exactly and nothing drifts as parts are added up.
 */
export const GRID = 48

export const snap = (beats: number): number => Math.round(beats * GRID) / GRID

export const BEATS_PER_BAR = 4

/** The bar (from 0) a time falls in. */
export const barOf = (beats: number, perBar = BEATS_PER_BAR): number => Math.floor(beats / perBar + 1e-9)

/** The position within its bar. */
export const inBar = (beats: number, perBar = BEATS_PER_BAR): number => beats - barOf(beats, perBar) * perBar

/** Whether a time is on a beat of the bar (not between). */
export const onBeat = (beats: number): boolean => Math.abs(beats - Math.round(beats)) < 1e-9

/** Swing: moves the off-beat eighths late by `amount` (0 is straight, 1/3 is a full triplet feel). */
export function swung(beats: number, amount: number): number {
  const frac = beats - Math.floor(beats)
  return Math.abs(frac - 0.5) < 1e-9 ? snap(beats + amount) : beats
}
