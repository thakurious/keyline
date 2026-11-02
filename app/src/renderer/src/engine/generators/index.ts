import { DEFAULT_CONTEXT, type Exercise, type GenContext } from '../exercise'
import { chordExercise, chordsExercise, diatonicExercise } from './chords'
import { createExercise } from './create'
import { echoExercise, intervalExercise, melodyExercise } from './melody'
import { passageExercise } from './passage'
import { progressionExercise } from './progression'
import { reductionExercise } from './reduction'
import { findNotesExercise, scaleExercise } from './scales'
import { sketchExercise } from './sketch'
import type { GeneratorSpec } from './spec'
import { legatoExercise, rhythmExercise, velocityExercise } from './touch'

export type { GeneratorSpec } from './spec'

/** Turns a spec into a concrete exercise for this player's keyboard. Same spec and seed, same exercise. */
export function generate(spec: GeneratorSpec, ctx: Partial<GenContext> = {}): Exercise {
  const c: GenContext = { ...DEFAULT_CONTEXT, ...ctx }
  switch (spec.kind) {
    case 'scale':
      return scaleExercise(spec, c)
    case 'findNotes':
      return findNotesExercise(spec, c)
    case 'chord':
      return chordExercise(spec, c)
    case 'chords':
      return chordsExercise(spec, c)
    case 'diatonic':
      return diatonicExercise(spec, c)
    case 'progression':
      return progressionExercise(spec, c)
    case 'melody':
      return melodyExercise(spec, c)
    case 'echo':
      return echoExercise(spec, c)
    case 'interval':
      return intervalExercise(spec, c)
    case 'velocity':
      return velocityExercise(spec, c)
    case 'legato':
      return legatoExercise(spec, c)
    case 'rhythm':
      return rhythmExercise(spec, c)
    case 'passage':
      return passageExercise(spec, c)
    case 'create':
      return createExercise(spec, c)
    case 'sketch':
      return sketchExercise(spec, c)
    case 'reduction':
      return reductionExercise(spec, c, generate)
  }
}
