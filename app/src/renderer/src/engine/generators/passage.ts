import { fitToRange, type GenContext, type Target } from '../exercise'
import { type Key, keyId, parseKey } from '../theory/key'
import { mod12, noteText, pc } from '../theory/note'
import { scaleNotes } from '../theory/scale'
import { finish } from './common'
import type { GeneratorSpec, PassageNote } from './spec'

type PassageSpec = Extract<GeneratorSpec, { kind: 'passage' }>

/** Notes this close together (in beats) are struck together, as one chord. */
const TOGETHER = 1 / 24

const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']

/** A note's name as the key spells it; notes outside the key take the key's sharps or flats. */
export function spellIn(midi: number, key?: Key): string {
  const p = mod12(midi)
  if (!key) return SHARPS[p] as string
  // Minor keys raise their 6th and 7th often enough (harmonic and melodic minor) that those spellings come first:
  // the leading note of D minor is C♯, not D♭.
  const scales =
    key.mode === 'major' ? (['major'] as const) : (['naturalMinor', 'harmonicMinor', 'melodicMinor'] as const)
  for (const scale of scales) {
    const inKey = scaleNotes(key.tonic, scale).find((n) => pc(n) === p)
    if (inKey) return noteText(inKey)
  }
  const flats = scaleNotes(key.tonic, key.mode === 'major' ? 'major' : 'naturalMinor').some((n) => n.acc < 0)
  return ((flats ? FLATS : SHARPS)[p] as string) ?? ''
}

/** Groups notes struck together into the steps of an exercise. */
export function groupSteps(notes: PassageNote[], key?: Key): Target[] {
  const sorted = [...notes].sort((a, b) => a.start - b.start || a.midi - b.midi)
  const steps: Target[] = []
  for (const n of sorted) {
    const last = steps.at(-1)
    const note = { midi: n.midi, role: 'melody' as const, label: spellIn(n.midi, key) }
    if (last && n.start - last.start < TOGETHER) {
      if (!last.notes.some((x) => x.midi === n.midi)) last.notes.push(note)
      last.dur = Math.max(last.dur, n.dur)
    } else {
      steps.push({ notes: [note], start: n.start, dur: n.dur })
    }
  }
  return steps
}

/**
 * One pass of the player's own music. It is moved by whole octaves to sit on their keyboard (the importer has
 * already split anything too wide into passes), and the other passes move with it so they line up as ghosts.
 */
export function passageExercise(spec: PassageSpec, ctx: GenContext) {
  const key = spec.key ? parseKey(spec.key) : undefined
  const fit = spec.keepRegister
    ? { shift: 0, fits: true }
    : fitToRange(
        spec.notes.map((n) => n.midi),
        ctx.range,
      )
  const shifted = spec.notes.map((n) => ({ ...n, midi: n.midi + fit.shift }))
  const exercise = finish(
    {
      generator: 'passage',
      title: spec.title,
      skills: spec.skills ?? [],
      keyId: key ? keyId(key) : undefined,
      targets: groupSteps(shifted, key),
      keepRegister: spec.keepRegister,
      strictness: { octave: 'exact' },
      tempo: spec.tempo,
      beatsPerBar: spec.beatsPerBar,
      hand: spec.hand,
    },
    ctx,
  )
  // Other passes usually sit in another register, so they are folded by octaves onto the keyboard: you see (and
  // hear) the harmony around your part, if not its exact octave.
  const [low, high] = ctx.range
  const fold = (midi: number) => {
    let m = midi + fit.shift
    while (m < low) m += 12
    while (m > high && m - 12 >= low) m -= 12
    return m
  }
  // Two parts folded onto the same notes would draw the same outline twice.
  const seen = new Set<string>()
  const ghosts = (spec.ghosts ?? [])
    .map((g) => ({ midi: fold(g.midi), start: g.start, dur: g.dur }))
    .filter((g) => {
      const id = `${g.midi}@${g.start}`
      if (seen.has(id)) return false
      seen.add(id)
      return true
    })
  const accompaniment = (spec.ghosts ?? []).map((g) => ({
    midi: g.midi,
    start: g.start,
    dur: g.dur,
    velocity: g.velocity,
    instrument: g.instrument,
  }))
  return { ...exercise, ghosts, accompaniment }
}
