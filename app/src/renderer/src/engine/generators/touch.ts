import { type GenContext, VELOCITY_BANDS } from '../exercise'
import { pickSeries, rng } from '../random'
import { keyId, keyName, keyScale, parseKey } from '../theory/key'
import { midiAtOrAbove, noteText, parseNote, transpose } from '../theory/note'
import { degreeSemitones } from '../theory/scale'
import { finish, sequence } from './common'
import type { GeneratorSpec } from './spec'

const BAND_WORD = { soft: 'soft', medium: 'medium', loud: 'loud' } as const

type VelocitySpec = Extract<GeneratorSpec, { kind: 'velocity' }>

/** Play one note softly, medium or loudly on request: the control orchestral dynamic layers depend on. */
export function velocityExercise(spec: VelocitySpec, ctx: GenContext) {
  const random = rng(ctx.seed)
  const note = parseNote(spec.note ?? 'C')
  const midi = midiAtOrAbove(note, 60)
  const allBands: (keyof typeof VELOCITY_BANDS)[] = ['soft', 'medium', 'loud']
  const bands = pickSeries(random, spec.bands ?? allBands, spec.count ?? 9)
  const targets = sequence(
    bands.map((band) => ({
      notes: [{ midi, label: noteText(note) }],
      dur: 1,
      velocity: VELOCITY_BANDS[band],
      prompt: `Play ${noteText(note)} ${BAND_WORD[band]}`,
    })),
  )
  return finish(
    {
      generator: 'velocity',
      title: 'Soft, medium, loud',
      skills: ['touch.velocity'],
      targets,
      strictness: { octave: 'pitchClass', velocity: true },
    },
    ctx,
  )
}

type LegatoSpec = Extract<GeneratorSpec, { kind: 'legato' }>

/** A five-finger line played so each note overlaps the next, the way legato sample patches expect. */
export function legatoExercise(spec: LegatoSpec, ctx: GenContext) {
  const key = parseKey(spec.key)
  const scale = degreeSemitones(keyScale(key))
  const degrees = spec.degrees ?? [1, 2, 3, 4, 5, 4, 3, 2, 1]
  const base = midiAtOrAbove(key.tonic, 55)
  const targets = sequence(
    degrees.map((d) => {
      const idx = d - 1
      return {
        notes: [
          {
            midi: base + (scale[idx] ?? 0),
            role: d === 1 ? ('root' as const) : ('melody' as const),
            label: noteText(transpose(key.tonic, idx, scale[idx] ?? 0)),
            // The left hand's little finger is the first: the same five notes are 5 4 3 2 1.
            finger: d <= 5 ? (ctx.leftHand ? 6 - d : d) : undefined,
          },
        ],
        dur: 1,
      }
    }),
  )
  return finish(
    {
      generator: 'legato',
      title: spec.joined === false ? `Five fingers in ${keyName(key)}` : `Joined-up notes in ${keyName(key)}`,
      skills:
        spec.joined === false ? [`fivefinger@${keyId(key)}`] : ['touch.legato', `fivefinger@${keyId(key)}`],
      keyId: keyId(key),
      hand: ctx.leftHand ? 'left' : 'right',
      targets,
      strictness: { octave: 'exact', legato: spec.joined !== false },
    },
    ctx,
  )
}

type RhythmSpec = Extract<GeneratorSpec, { kind: 'rhythm' }>

/** One note, played to a rhythm: start on time and let go on time. */
export function rhythmExercise(spec: RhythmSpec, ctx: GenContext) {
  const note = parseNote(spec.note ?? 'C')
  const midi = midiAtOrAbove(note, 60)
  const pattern = Array.from({ length: spec.repeat ?? 2 }, () => spec.pattern).flat()
  const targets = sequence(pattern.map((beats) => ({ notes: [{ midi, label: noteText(note) }], dur: beats })))
  return finish(
    {
      generator: 'rhythm',
      title: 'Rhythm',
      skills: ['rhythm.pulse'],
      targets,
      tempo: spec.tempo ?? 72,
      strictness: { octave: 'pitchClass', timing: true, duration: true },
    },
    ctx,
  )
}
