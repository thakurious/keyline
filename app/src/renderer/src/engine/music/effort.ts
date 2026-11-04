import type { FilmNote } from '@shared/progress'

export type Effort = 'easy' | 'medium' | 'hard'

export interface EffortInfo {
  level: Effort
  /** The most notes struck at the same moment: a chord of three is three. */
  chord: number
  /** The most separate moments in any one second. */
  rate: number
}

/**
 * How much a part asks of a player at a keyboard: how many notes at once and how many moments a second. The part is played
 * one note or chord at a time as it reaches the line, so this is about effort and length, not about keeping time.
 */
export function effortOf(notes: FilmNote[], tempo: number): EffortInfo {
  const starts = [...new Set(notes.map((n) => Math.round(n.start * 48) / 48))].sort((a, b) => a - b)
  let chord = 1
  for (const t of starts) chord = Math.max(chord, notes.filter((n) => Math.abs(n.start - t) < 1e-6).length)
  let rate = 0
  for (const [i, t] of starts.entries()) {
    let count = 1
    for (let j = i + 1; j < starts.length && ((starts[j] as number) - t) * (60 / tempo) < 1; j++) count++
    rate = Math.max(rate, count)
  }
  const level: Effort = chord <= 3 && rate <= 3 ? 'easy' : chord <= 4 && rate <= 6 ? 'medium' : 'hard'
  return { level, chord, rate }
}
