import type { GenContext, Target } from '../exercise'
import { pickSeries, rng, shuffle } from '../random'
import {
  type Chord,
  chordName,
  chordSymbol,
  chordTones,
  INVERSION_NAME,
  inversionCount,
  type Quality,
  type VoicedNote,
  voiceClose,
} from '../theory/chord'
import { keyId, keyName, parseKey } from '../theory/key'
import { midiAtOrAbove, noteId, parseNote } from '../theory/note'
import { diatonicChord, numeralOf } from '../theory/numeral'
import { finish, sequence } from './common'
import type { GeneratorSpec } from './spec'

/** Skill id for a chord shape: triad.minor.inv1@Eb. */
export function chordSkill(chord: Chord, inversion: number): string {
  const family = ['major', 'minor', 'dim', 'aug'].includes(chord.quality) ? 'triad' : 'chord'
  return `${family}.${chord.quality}${inversion ? `.inv${inversion}` : ''}@${noteId(chord.root)}`
}

/** The close voicing of one inversion that sits inside the keyboard, nearest its middle; undefined if none fits. */
function fitChord(chord: Chord, inversion: number, range: [number, number]): VoicedNote[] | undefined {
  const [lo, hi] = range
  const centre = (lo + hi) / 2
  let best: VoicedNote[] | undefined
  let bestScore = Number.POSITIVE_INFINITY
  for (let floor = lo; floor <= hi; floor++) {
    const v = voiceClose(chord, inversion, floor)
    const first = v[0]?.midi ?? 0
    const last = v.at(-1)?.midi ?? 0
    if (first !== floor || last > hi) continue
    const score = Math.abs((first + last) / 2 - centre)
    if (score < bestScore) {
      best = v
      bestScore = score
    }
  }
  return best
}

/**
 * The close voicing that sits inside the keyboard. A chord too wide to stand on its root (a thirteenth from B on 25
 * keys) is turned into the first inversion that fits, and the exercise names it, rather than running off the end.
 */
function placeChord(chord: Chord, inversion: number, range: [number, number]) {
  const wanted = fitChord(chord, inversion, range)
  if (wanted) return { voiced: wanted, inversion }
  for (let inv = 0; inv <= inversionCount(chord.quality); inv++) {
    const voiced = fitChord(chord, inv, range)
    if (voiced) return { voiced, inversion: inv }
  }
  return { voiced: voiceClose(chord, inversion, range[0]), inversion }
}

/**
 * An open (spread) voicing: root and fifth at the bottom, every other note an octave or so above, the way a pad or a
 * string section spreads a chord. Placed as low as the keyboard allows, since the spread is about weight.
 */
export function voiceOpen(chord: Chord, range: [number, number]): VoicedNote[] {
  const tones = chordTones(chord)
  const fifth = tones.find((t) => t.role === 'fifth')
  const upper = tones.filter((t) => t.role !== 'root' && t !== fifth)
  for (let floor = range[0]; floor <= range[1]; floor++) {
    const root = midiAtOrAbove(chord.root, floor)
    const out: VoicedNote[] = [{ midi: root, note: chord.root, role: 'root', label: 'R' }]
    if (fifth) {
      const m = midiAtOrAbove(fifth.note, root + 1)
      out.push({ midi: m, note: fifth.note, role: fifth.role, label: fifth.label })
    }
    // Everything else goes above the fifth, each note in its nearest place there: the gap stays at the bottom.
    const top = out.at(-1)?.midi ?? root
    for (const t of upper) {
      const m = midiAtOrAbove(t.note, top + 1)
      out.push({ midi: m, note: t.note, role: t.role, label: t.label })
    }
    out.sort((x, y) => x.midi - y.midi)
    if ((out.at(-1)?.midi ?? 0) <= range[1]) return out
  }
  return voiceClose(chord, 0, range[0])
}

/**
 * A wide voicing: the spread voicing with the root doubled an octave above the bass, so the left hand has an octave and
 * the right hand the rest of the chord. It needs a big keyboard, and falls back to the spread voicing without one.
 */
export function voiceWide(chord: Chord, range: [number, number]): VoicedNote[] {
  // The bass starts no lower than the A below the bottom of a cello's range, 33: lower than that is a rumble.
  const open = voiceOpen(chord, [Math.max(range[0], 33), range[1]])
  const root = open[0]
  if (!root || open.some((n) => n.midi === root.midi + 12) || root.midi + 12 > range[1]) return open
  const wide = [...open, { ...root, midi: root.midi + 12 }].sort((a, b) => a.midi - b.midi)
  return (wide.at(-1)?.midi ?? 0) <= range[1] ? wide : open
}

/** A chord voiced in close position inside the keyboard, as one target. */
export function chordTarget(
  chord: Chord,
  inversion: number,
  range: [number, number],
  numeral?: string,
): Omit<Target, 'start'> {
  const placed = placeChord(chord, inversion, range)
  const voiced = placed.voiced
  inversion = placed.inversion
  const bass = voiced[0]?.note
  const symbol = chordSymbol({ ...chord, bass: inversion ? bass : undefined })
  return {
    notes: voiced.map((v) => ({ midi: v.midi, role: v.role, label: v.label })),
    dur: 2,
    chord: { symbol, numeral, name: chordName(chord) },
    prompt: `${chordName(chord)}${inversion ? `, ${INVERSION_NAME[inversion]}` : ''}`,
  }
}

type ChordSpec = Extract<GeneratorSpec, { kind: 'chord' }>

export function chordExercise(spec: ChordSpec, ctx: GenContext) {
  const chord: Chord = { root: parseNote(spec.root), quality: spec.quality }
  const inversion = spec.inversion ?? 0
  const target = chordTarget(chord, inversion, ctx.range)
  return finish(
    {
      generator: 'chord',
      title: target.prompt ?? chordSymbol(chord),
      skills: [chordSkill(chord, inversion)],
      targets: sequence([target]),
      strictness: { octave: 'pitchClass' },
    },
    ctx,
  )
}

type ChordsSpec = Extract<GeneratorSpec, { kind: 'chords' }>

/** A drill of chord shapes from any root: "Any major or minor chord". */
export function chordsExercise(spec: ChordsSpec, ctx: GenContext) {
  const random = rng(ctx.seed)
  const combos = spec.roots.flatMap((root) =>
    spec.qualities.flatMap((quality) =>
      (spec.inversions ?? [0])
        .filter((inv) => inv <= inversionCount(quality))
        .map((inversion) => ({ chord: { root: parseNote(root), quality } as Chord, inversion })),
    ),
  )
  const series = pickSeries(random, combos, spec.count ?? 10)
  const wide = spec.voicing === 'wide'
  const open = spec.voicing === 'open' || wide
  const targets = series.map((c) => {
    const target = chordTarget(c.chord, c.inversion, ctx.range)
    if (!open) return target
    const voiced = wide ? voiceWide(c.chord, ctx.range) : voiceOpen(c.chord, ctx.range)
    const notes = voiced.map((v) => ({ midi: v.midi, role: v.role, label: v.label }))
    return { ...target, notes, prompt: `${chordName(c.chord)}, ${wide ? 'wide' : 'spread'}` }
  })
  return finish(
    {
      generator: 'chords',
      title: spec.hidden
        ? 'Hear the chord, play it back'
        : wide
          ? 'Wide chords'
          : open
            ? 'Spread chords'
            : 'Chord drill',
      skills: [
        ...new Set(
          series.map((c) =>
            spec.hidden ? `ear.chord.${c.chord.quality}` : chordSkill(c.chord, c.inversion),
          ),
        ),
      ],
      targets: sequence(targets),
      hidden: spec.hidden,
      // A spread voicing is about register, so the octave counts.
      strictness: { octave: open ? 'exact' : 'pitchClass' },
    },
    ctx,
  )
}

type DiatonicSpec = Extract<GeneratorSpec, { kind: 'diatonic' }>

/** The chords of a key, called by name, numeral or both. */
export function diatonicExercise(spec: DiatonicSpec, ctx: GenContext) {
  const key = parseKey(spec.key)
  const size = spec.size ?? 'triad'
  const degrees = spec.degrees ?? [1, 2, 3, 4, 5, 6, 7]
  const inversions = spec.inversions ?? [0]
  const random = rng(ctx.seed)

  let steps = degrees.flatMap((degree) => inversions.map((inversion) => ({ degree, inversion })))
  if (spec.order === 'down') steps = steps.reverse()
  if (spec.order === 'random') steps = shuffle(random, steps)
  if (!steps.length) throw new Error('Nothing to play: no chords match the chosen degrees and inversions.')
  if (spec.count)
    steps = Array.from({ length: spec.count }, (_, i) => steps[i % steps.length] as (typeof steps)[number])

  const call = spec.call ?? 'both'
  const targets = steps.flatMap(({ degree, inversion }) => {
    // In minor keys the raised seventh only changes V and vii°.
    const raise = Boolean(spec.raisedSeventh) && key.mode === 'minor' && (degree === 5 || degree === 7)
    const chord = diatonicChord(key, degree, size, raise)
    if (!chord) return []
    const numeral = numeralOf(chord, key, inversion)
    const target = chordTarget(chord, inversion, ctx.range, numeral)
    const prompt =
      call === 'numeral'
        ? numeral
        : call === 'symbol'
          ? (target.chord?.symbol ?? '')
          : `${numeral} · ${target.chord?.symbol}`
    return [{ ...target, prompt }]
  })

  return finish(
    {
      generator: 'diatonic',
      title: `The ${size === 'triad' ? 'chords' : 'seventh chords'} of ${keyName(key)}`,
      skills: [
        `diatonic.${size}s@${keyId(key)}`,
        ...(inversions.some((i) => i > 0) ? [`inversions.${size}s@${keyId(key)}`] : []),
      ],
      keyId: keyId(key),
      targets: sequence(targets),
      strictness: { octave: 'pitchClass' },
    },
    ctx,
  )
}

export type { Quality }
