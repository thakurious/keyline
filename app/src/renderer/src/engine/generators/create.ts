import type { GenContext, Target } from '../exercise'
import { type Chord, chordName, chordSymbol, chordTones } from '../theory/chord'
import { keyId, keyName, keyScale, parseKey, tonicPc } from '../theory/key'
import { mod12, noteText, pc } from '../theory/note'
import { numeralOf } from '../theory/numeral'
import { SCALE_LABEL, scaleNotes } from '../theory/scale'
import { finish } from './common'
import { parseStep, voiceLead } from './progression'
import type { GeneratorSpec } from './spec'

type CreateSpec = Extract<GeneratorSpec, { kind: 'create' }>

const TITLE: Record<CreateSpec['brief'], string> = {
  improvise: 'Improvise over the loop',
  questionAnswer: 'A question and its answer',
  theme: 'Your own theme',
}

/**
 * A Create exercise: a backing loop plays, and the player makes up a line over it. The steps are the bars, with no
 * notes to hit; the CreateGrader checks what was played against the brief afterwards.
 */
export function createExercise(spec: CreateSpec, ctx: GenContext) {
  const key = parseKey(spec.key)
  const once = spec.numerals.map((n) => parseStep(n, key))
  const chords: Chord[] = Array.from({ length: spec.repeat ?? 1 }, () => once).flat()
  const beats = spec.beatsPerChord ?? 4
  const scaleName = spec.scale ?? keyScale(key)
  const scale = scaleNotes(key.tonic, scaleName).map(pc)

  // The backing sits in the lower part of the keyboard, voice-led, leaving the top for the player's line.
  const [low, high] = ctx.range
  const backingTop = Math.min(high - 7, low + 14)
  const voicings = voiceLead(chords, [low, Math.max(low + 12, backingTop)])

  const targets: Target[] = chords.map((chord, i) => ({
    notes: [],
    start: i * beats,
    dur: beats,
    chord: { symbol: chordSymbol(chord), numeral: numeralOf(chord, key), name: chordName(chord) },
    prompt: numeralOf(chord, key),
  }))
  const backing = voicings.flatMap((v, i) =>
    v.notes.map((n) => ({ midi: n.midi, start: i * beats, dur: beats, role: n.role })),
  )
  const exercise = finish(
    {
      generator: 'create',
      title: `${TITLE[spec.brief]} in ${keyName(key)}`,
      skills: [`create.${spec.brief}@${keyId(key)}`],
      keyId: keyId(key),
      targets,
      tempo: spec.tempo ?? 76,
      strictness: { octave: 'pitchClass' },
    },
    ctx,
  )
  return {
    ...exercise,
    ghosts: backing,
    accompaniment: backing.map(({ midi, start, dur }) => ({ midi, start, dur })),
    create: {
      brief: spec.brief,
      scale,
      scaleName: spec.scale
        ? `the ${noteText(key.tonic)} ${(SCALE_LABEL[spec.scale] ?? spec.scale).toLowerCase()}`
        : keyName(key),
      tonic: tonicPc(key),
      tonicName: noteText(key.tonic),
      chords: chords.map((chord, i) => ({
        start: i * beats,
        dur: beats,
        tones: chordTones(chord).map((t) => mod12(pc(t.note))),
        symbol: chordSymbol(chord),
        numeral: numeralOf(chord, key),
      })),
      bars: Math.ceil((chords.length * beats) / exercise.beatsPerBar),
    },
  }
}
