import type { GenContext } from '../exercise'
import { pickSeries, rng } from '../random'
import { type Key, keyId, keyName, keyScale, parseKey } from '../theory/key'
import { midiAtOrAbove, noteText, parseNote } from '../theory/note'
import {
  leftHandFingering,
  rightHandFingeringRun,
  SCALE_LABEL,
  type ScaleName,
  scaleDegrees,
} from '../theory/scale'
import { type Draft, finish, sequence } from './common'
import type { GeneratorSpec } from './spec'

type ScaleSpec = Extract<GeneratorSpec, { kind: 'scale' }>

/** Symmetrical scales belong to a note rather than to a major or minor key. */
function scaleTitle(key: Key, scale: ScaleName): string {
  if (scale === 'wholeTone' || scale === 'octatonic')
    return `${noteText(key.tonic)} ${SCALE_LABEL[scale]} scale`
  return `${keyName({ tonic: key.tonic, mode: key.mode })}${scale === keyScale(key) ? '' : ` (${SCALE_LABEL[scale]})`} scale`
}

export function scaleExercise(spec: ScaleSpec, ctx: GenContext) {
  const key: Key = parseKey(spec.key)
  const scale: ScaleName = spec.scale ?? keyScale(key)
  const hand = spec.hand ?? (ctx.leftHand ? 'left' : 'right')
  const direction = spec.direction ?? 'up'
  const degrees = scaleDegrees(key.tonic, scale)
  const perOctave = degrees.length

  // Two octaves need 25 keys starting on the tonic. On a 25-key keyboard that only works from C, so other keys
  // fall back to one octave rather than running off the end.
  let octaves = spec.octaves ?? 1
  const adaptations: string[] = []
  const lowestTonic = midiAtOrAbove(key.tonic, ctx.range[0])
  if (octaves === 2 && lowestTonic + 24 > ctx.range[1]) {
    octaves = 1
    adaptations.push('Two octaves don’t fit on your keyboard, so this is one octave. Play it twice.')
  }

  const tonicMidi = midiAtOrAbove(key.tonic, 48)
  const run = (name: ScaleName) => {
    const notes = scaleDegrees(key.tonic, name)
    const up = Array.from({ length: notes.length * octaves + 1 }, (_, i) => {
      const d = notes[i % notes.length]
      const octave = Math.floor(i / notes.length)
      const midi = midiAtOrAbove(d?.note ?? key.tonic, tonicMidi + octave * 12)
      return { midi: i === 0 ? tonicMidi : midi, degree: d?.degree ?? 1, note: d?.note ?? key.tonic }
    })
    // midiAtOrAbove keeps each note above the previous octave's tonic; make the run strictly ascending.
    for (let i = 1; i < up.length; i++) {
      const prev = up[i - 1]?.midi ?? 0
      const cur = up[i]
      if (cur) while (cur.midi <= prev) cur.midi += 12
    }
    return up
  }
  const up = run(scale)

  const fingersUp =
    perOctave === 7
      ? hand === 'right'
        ? rightHandFingeringRun(key.tonic, scale, octaves)
        : leftHandFingering(key.tonic, scale, octaves)
      : undefined
  const withFingers = (notes: ReturnType<typeof run>) =>
    notes.map((n, i) => ({
      midi: n.midi,
      role: n.degree === 1 ? ('root' as const) : ('melody' as const),
      label: noteText(n.note),
      finger: fingersUp?.[i],
    }))
  const notesUp = withFingers(up)
  // A different scale on the way down keeps the fingers of the degree it replaces.
  const down = spec.descend && spec.descend !== scale ? withFingers(run(spec.descend)) : notesUp
  const path =
    direction === 'up'
      ? notesUp
      : direction === 'down'
        ? [...down].reverse()
        : [...notesUp, ...[...down].reverse().slice(1)]

  const draft: Draft = {
    generator: 'scale',
    title: `${scaleTitle(key, scale)}${spec.descend && spec.descend !== scale ? `, down as ${SCALE_LABEL[spec.descend]}` : ''}, ${hand} hand`,
    skills: [`scale.${scale}@${keyId(key)}`],
    keyId: keyId(key),
    hand,
    targets: sequence(path.map((n) => ({ notes: [n], dur: 1 }))),
    strictness: { octave: 'exact' },
    adaptations,
  }
  if (!fingersUp && perOctave === 7) {
    draft.adaptations?.push('Finger numbers are only shown for keys where the standard pattern applies.')
  }
  return finish(draft, ctx)
}

type FindSpec = Extract<GeneratorSpec, { kind: 'findNotes' }>

const ALL_NAMES = [
  'C',
  'C#',
  'Db',
  'D',
  'D#',
  'Eb',
  'E',
  'F',
  'F#',
  'Gb',
  'G',
  'G#',
  'Ab',
  'A',
  'A#',
  'Bb',
  'B',
]

function findTitle(names?: string[]): string {
  if (!names) return 'Find any note'
  if (names.length <= 3) return `Find ${names.map((n) => noteText(parseNote(n))).join(' and ')}`
  return names.every((n) => n.length === 1) ? 'Find the white keys' : 'Find these notes'
}

/** "Find E♭": single notes, any octave. Builds keyboard geography. */
export function findNotesExercise(spec: FindSpec, ctx: GenContext) {
  const random = rng(ctx.seed)
  const names = pickSeries(random, spec.names ?? ALL_NAMES, spec.count ?? 12)
  const targets = sequence(
    names.map((name) => {
      const note = parseNote(name)
      return {
        notes: [{ midi: midiAtOrAbove(note, 60), label: noteText(note) }],
        dur: 1,
        prompt: `Find ${noteText(note)}`,
      }
    }),
  )
  return finish(
    {
      generator: 'findNotes',
      title: findTitle(spec.names),
      skills: ['geo.findNotes'],
      targets,
      strictness: { octave: 'pitchClass' },
    },
    ctx,
  )
}
