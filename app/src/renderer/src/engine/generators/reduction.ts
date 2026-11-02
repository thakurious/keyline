import { type Exercise, type GenContext, shiftTargets, type Target } from '../exercise'
import { finish } from './common'
import type { GeneratorSpec } from './spec'

type ReductionSpec = Extract<GeneratorSpec, { kind: 'reduction' }>

/** Notes struck within this many beats of each other are struck together. */
const TOGETHER = 1 / 48

/**
 * The passes of a cue played as one piece: low strings, string bed, theme and the rest, each moved to the register
 * of its instrument, with the notes that start together merged into one step for two hands.
 */
export function reductionExercise(
  spec: ReductionSpec,
  ctx: GenContext,
  generate: (spec: GeneratorSpec, ctx: GenContext) => Exercise,
): Exercise {
  const parts = spec.passes.map((p) => {
    const exercise = generate(p.spec, ctx)
    // Move the pass by whole octaves until the middle of its notes is nearest `at`.
    const midis = exercise.targets.flatMap((t) => t.notes.map((n) => n.midi)).sort((a, b) => a - b)
    const middle = midis[Math.floor(midis.length / 2)] ?? p.at
    return { exercise, targets: shiftTargets(exercise.targets, 12 * Math.round((p.at - middle) / 12)) }
  })
  const steps = parts.flatMap((p) => p.targets).sort((a, b) => a.start - b.start)

  const targets: Target[] = []
  for (const step of steps) {
    const last = targets.at(-1)
    if (last && step.start - last.start < TOGETHER) {
      for (const n of step.notes) if (!last.notes.some((x) => x.midi === n.midi)) last.notes.push(n)
      last.notes.sort((a, b) => a.midi - b.midi)
      last.dur = Math.min(last.dur, step.dur)
      last.chord = last.chord ?? step.chord
    } else targets.push({ ...step, notes: [...step.notes] })
  }

  const first = parts[0]?.exercise
  return finish(
    {
      generator: 'reduction',
      title: spec.title ?? 'A reduction',
      skills: ['orchestration.reduction'],
      keyId: first?.keyId,
      targets,
      tempo: spec.tempo ?? first?.tempo,
      beatsPerBar: first?.beatsPerBar,
      // Written in the register each part sounds in, so the notes are not moved to fit.
      keepRegister: true,
      strictness: { octave: 'exact' },
    },
    ctx,
  )
}
