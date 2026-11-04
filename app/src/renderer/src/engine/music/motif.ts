import { pick } from '../random'

/** One note of the hook: its step relative to the hook's first note, and where it sits in its bar. */
export interface HookNote {
  step: number
  start: number
  dur: number
}

/**
 * The theme's hook: one bar that the whole piece, and every piece in a film, is built from. It has a rhythm and an outline
 * (a leap, answered by a step back the other way) that make it recognisable, and the engine only ever shows it again,
 * moved, turned over, quickened or cut short.
 */
export interface Motif {
  hook: HookNote[]
  /** The rhythm as lengths in beats: what a listener remembers first. */
  rhythm: string
  /** Up, down and same, one per move: the outline. */
  outline: string
  /** The size in scale steps of the leap that gives the hook its character. */
  leap: number
}

/** One bar of rhythm as note lengths in beats. They all add up to four, and each has a long note and short ones. */
export const HOOK_RHYTHMS: readonly (readonly number[])[] = [
  [2, 1, 1],
  [1.5, 0.5, 1, 1],
  [1, 1, 2],
  [1, 0.5, 0.5, 2],
  [1.5, 0.5, 2],
  [1, 0.5, 0.5, 1, 1],
  [0.5, 0.5, 1, 2],
  [1.5, 0.5, 1.5, 0.5],
  [1, 1, 0.5, 0.5, 1],
  [2, 0.5, 0.5, 1],
  [1, 2, 1],
]

export const outlineOf = (steps: number[]): string =>
  steps
    .slice(1)
    .map((s, i) => (s > (steps[i] as number) ? 'u' : s < (steps[i] as number) ? 'd' : 's'))
    .join('')

function intervalsFor(rand: () => number, n: number): { steps: number[]; leap: number } {
  const leap = pick(rand, [3, 4, 4, 5, -3, -4])
  const moves = n - 1
  const at = pick(rand, moves <= 2 ? [0, moves - 1] : [0, 0, 1, moves - 1])
  const deltas = Array.from({ length: moves }, () => pick(rand, [-2, -1, -1, -1, 1, 1, 1, 2]))
  deltas[at] = leap
  // A leap is answered by a step back the other way.
  if (deltas[at + 1] !== undefined) deltas[at + 1] = -Math.sign(leap) * pick(rand, [1, 1, 2])
  // Now and then the hook opens on a repeated note, which is easy to remember and easy to play.
  if (at !== 0 && rand() < 0.3) deltas[0] = 0
  const steps = [0]
  for (const d of deltas) steps.push((steps.at(-1) as number) + d)
  return { steps, leap }
}

/** How distinctive and singable a hook is: higher is better. */
export function hookScore(m: Motif): number {
  const steps = m.hook.map((h) => h.step)
  const span = Math.max(...steps) - Math.min(...steps)
  const durs = new Set(m.hook.map((h) => h.dur)).size
  let score = 0
  score += durs >= 2 ? 1 : 0
  score += m.hook.some((h) => h.start % 1 !== 0) ? 1 : 0
  score += span >= 3 && span <= 5 ? 2 : span === 6 ? 0.5 : -2
  score += /u.*d|d.*u/.test(m.outline) ? 1 : 0
  score += m.hook.length >= 4 ? 0.5 : 0
  // Not a plain scale run: a run goes the same way every time.
  score -= /^u+$|^d+$/.test(m.outline) ? 2 : 0
  return score
}

/** A hook for a film, chosen from many for its outline and rhythm. The same generator always gives the same hook. */
export function makeMotif(rand: () => number, rhythms: readonly (readonly number[])[] = HOOK_RHYTHMS): Motif {
  let best: Motif | undefined
  let bestScore = Number.NEGATIVE_INFINITY
  for (let i = 0; i < 40; i++) {
    const durs = pick(rand, rhythms)
    const { steps, leap } = intervalsFor(rand, durs.length)
    let at = 0
    const hook = durs.map((dur, k) => {
      const note = { step: steps[k] as number, start: at, dur }
      at += dur
      return note
    })
    const m: Motif = { hook, rhythm: durs.join(','), outline: outlineOf(steps), leap }
    const score = hookScore(m) + rand() * 0.25
    if (score > bestScore) {
      best = m
      bestScore = score
    }
  }
  return best as Motif
}
