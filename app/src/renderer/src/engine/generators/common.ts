import {
  allMidis,
  type Exercise,
  fitsRange,
  fitToRange,
  type GenContext,
  LENIENT,
  type Strictness,
  shiftTargets,
  type Target,
} from '../exercise'

export interface Draft {
  generator: string
  title: string
  skills: string[]
  keyId?: string
  targets: Target[]
  strictness?: Partial<Strictness>
  tempo?: number
  beatsPerBar?: number
  hand?: 'right' | 'left'
  hidden?: boolean
  adaptations?: string[]
  /**
   * The notes are written in the register they must sound in (orchestration). They are never moved to fit; if they
   * lie outside the keyboard, the exercise asks for the octave buttons instead.
   */
  keepRegister?: boolean
}

/** A stable id for an exercise: generator, title and seed. */
function exerciseId(draft: Draft, seed: number): string {
  return `${draft.generator}:${draft.title}:${seed}`.replace(/\s+/g, '-').toLowerCase()
}

/**
 * Finishes an exercise: moves it by octaves to sit on the player's keyboard and records anything that had to be
 * adapted. When register matters (exact octave) and the passage is too wide, it is centred and the exercise asks
 * for the octave buttons instead of silently changing the notes.
 */
export function finish(draft: Draft, ctx: GenContext): Exercise {
  const strictness = { ...LENIENT, ...draft.strictness }
  const adaptations = [...(draft.adaptations ?? [])]
  const fit = draft.keepRegister ? { shift: 0, fits: true } : fitToRange(allMidis(draft.targets), ctx.range)
  const targets = shiftTargets(draft.targets, fit.shift)
  let octaveHint = 0
  if (!fit.fits) {
    adaptations.push(
      'This passage is wider than your keyboard. Play it in two halves, using the octave buttons to reach the part that doesn’t fit.',
    )
  }
  if (!fitsRange(targets, ctx.range) && strictness.octave === 'exact') {
    const overTop = Math.max(...allMidis(targets)) - ctx.range[1]
    octaveHint =
      overTop > 0 ? Math.ceil(overTop / 12) : -Math.ceil((ctx.range[0] - Math.min(...allMidis(targets))) / 12)
  }
  return {
    id: exerciseId(draft, ctx.seed),
    generator: draft.generator,
    skills: draft.skills,
    keyId: draft.keyId,
    title: draft.title,
    targets,
    strictness,
    tempo: draft.tempo ?? 72,
    beatsPerBar: draft.beatsPerBar ?? 4,
    hand: draft.hand,
    hidden: draft.hidden,
    octaveHint,
    adaptations,
  }
}

/** Lays steps out one after another, `beats` apart. */
export function sequence(targets: Omit<Target, 'start'>[], gap = 0): Target[] {
  let t = 0
  return targets.map((target) => {
    const placed = { ...target, start: t }
    t += target.dur + gap
    return placed
  })
}
