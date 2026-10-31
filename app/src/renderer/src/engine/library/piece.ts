import type { Smf } from '@/midi/smf'
import type { SessionConfig, SessionItem } from '@/stores/session'
import { fitToRange } from '../exercise'
import type { PassageNote } from '../generators/spec'
import { ALL_KEYS, type KeyId, keyName, parseKey, tonicPc } from '../theory/key'
import { mod12 } from '../theory/note'

/**
 * The player's own music (My music, docs/01 §5 "Learn from your music"): a MIDI file read into parts, split into
 * sections, and turned into passes their keyboard can manage.
 */

export interface PiecePart {
  id: string
  name: string
  /** "Strings · three-note chords". */
  detail: string
  notes: PassageNote[]
  low: number
  high: number
  /** Most notes sounding at once. */
  maxChord: number
}

/** Which hand plays a part, or `split` to divide a two-handed part at middle C into a left and a right pass. */
export type Hand = 'right' | 'left' | 'split'

export interface Section {
  name: string
  /** Bars, counted from 0; `end` is not included. */
  start: number
  end: number
}

export interface MidiPiece {
  kind: 'midi'
  name: string
  key?: KeyId
  bpm: number
  beatsPerBar: number
  /** The time signature as written, for display. */
  meter: [number, number]
  bars: number
  parts: PiecePart[]
  /** The parts chosen to practise, in order, and the hand for each. */
  chosen: { part: string; hand: Hand }[]
  sections: Section[]
}

export interface ProgressionPiece {
  kind: 'progression'
  name: string
  key: KeyId
  /** Numerals (`bVI`) where the chord has one, chord symbols otherwise. */
  steps: string[]
  bpm: number
}

export type Piece = MidiPiece | ProgressionPiece

/** One thing to play in a section: a part, or a slice of one, small enough for the keyboard. */
export interface Pass {
  title: string
  part: string
  hand: 'right' | 'left'
  notes: PassageNote[]
}

const DRUMS = 9
const SPLIT_POINT = 60

// General MIDI programs come in families of eight.
const GM_FAMILY = [
  'Piano',
  'Tuned percussion',
  'Organ',
  'Guitar',
  'Bass',
  'Strings',
  'Strings ensemble',
  'Brass',
  'Reeds',
  'Flutes and pipes',
  'Synth lead',
  'Synth pad',
  'Synth effects',
  'World instruments',
  'Percussive',
  'Sound effects',
]

const CHORD_WORDS = ['', 'single line', 'two-note chords', 'three-note chords', 'four-note chords']

function maxChord(notes: PassageNote[]): number {
  const events = notes.flatMap((n) => [
    { t: n.start, d: 1 },
    { t: n.start + n.dur, d: -1 },
  ])
  // Ends sort before starts at the same moment, so a repeated note doesn't count as two.
  events.sort((a, b) => a.t - b.t || a.d - b.d)
  let now = 0
  let most = 0
  for (const e of events) {
    now += e.d
    most = Math.max(most, now)
  }
  return most
}

function describe(notes: PassageNote[], program?: number): string {
  const most = maxChord(notes)
  const texture = most <= 1 ? 'single line' : (CHORD_WORDS[most] ?? `chords of up to ${most} notes`)
  const family = program === undefined ? undefined : GM_FAMILY[Math.floor(program / 8)]
  return family ? `${family} · ${texture}` : texture.charAt(0).toUpperCase() + texture.slice(1)
}

// Krumhansl–Kessler key profiles: how strongly each degree of a major or minor key is felt.
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]

function correlation(a: number[], b: number[]): number {
  const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length
  const ma = mean(a)
  const mb = mean(b)
  let num = 0
  let da = 0
  let db = 0
  for (let i = 0; i < a.length; i++) {
    const x = (a[i] ?? 0) - ma
    const y = (b[i] ?? 0) - mb
    num += x * y
    da += x * x
    db += y * y
  }
  return da && db ? num / Math.sqrt(da * db) : 0
}

/**
 * The key the notes most likely belong to, weighting each note by how long it sounds. A key signature in the file
 * wins if it is nearly as likely, since DAWs often write a correct one.
 */
export function detectKey(
  notes: PassageNote[],
  signature?: { sharps: number; minor: boolean },
): KeyId | undefined {
  if (!notes.length) return undefined
  const weights = Array.from({ length: 12 }, () => 0)
  for (const n of notes) weights[mod12(n.midi)] = (weights[mod12(n.midi)] ?? 0) + n.dur
  // Music usually starts on its home note in the bass, which tells relative keys (F major, D minor) apart.
  const first = Math.min(...notes.map((n) => n.start))
  const opening = notes.filter((n) => n.start - first < 1e-6).sort((a, b) => a.midi - b.midi)[0]
  const total = weights.reduce((a, b) => a + b, 0)
  if (opening) weights[mod12(opening.midi)] = (weights[mod12(opening.midi)] ?? 0) + total / 6
  const scored = ALL_KEYS.map((id) => {
    const key = parseKey(id)
    const profile = key.mode === 'major' ? MAJOR_PROFILE : MINOR_PROFILE
    const rotated = Array.from({ length: 12 }, (_, i) => profile[mod12(i - tonicPc(key))] ?? 0)
    return { id, score: correlation(weights, rotated) }
  }).sort((a, b) => b.score - a.score)
  const best = scored[0]
  if (signature) {
    const sig = ALL_KEYS.find((id) => {
      const key = parseKey(id)
      return (key.mode === 'minor') === signature.minor && sharpsOf(id) === signature.sharps
    })
    const sigScore = scored.find((s) => s.id === sig)?.score
    if (sig && best && sigScore !== undefined && best.score - sigScore < 0.05) return sig
  }
  return best?.id
}

const MAJOR_SHARPS: Record<string, number> = {
  C: 0,
  G: 1,
  D: 2,
  A: 3,
  E: 4,
  B: 5,
  'F#': 6,
  Db: -5,
  Ab: -4,
  Eb: -3,
  Bb: -2,
  F: -1,
}

function sharpsOf(id: KeyId): number {
  const key = parseKey(id)
  if (key.mode === 'major') return MAJOR_SHARPS[id] ?? 0
  // A minor key shares its signature with the major a minor third above.
  const relative = ALL_KEYS.find((k) => !k.endsWith('m') && mod12(tonicPc(parseKey(k)) - tonicPc(key)) === 3)
  return relative ? (MAJOR_SHARPS[relative] ?? 0) : 0
}

/** Reads a MIDI file into a piece: parts (one per track and channel), key, tempo, metre and sections. */
export function pieceFromSmf(smf: Smf, fileName: string): MidiPiece {
  const ppq = smf.ppq
  const parts: PiecePart[] = []
  for (const [t, track] of smf.tracks.entries()) {
    const channels = [...new Set(track.notes.map((n) => n.channel))]
      .filter((c) => c !== DRUMS)
      .sort((a, b) => a - b)
    for (const channel of channels) {
      const notes: PassageNote[] = track.notes
        .filter((n) => n.channel === channel)
        .map((n) => ({
          midi: n.midi,
          start: Math.round((n.tick / ppq) * 96) / 96,
          dur: Math.max(1 / 16, Math.round((n.ticks / ppq) * 96) / 96),
          velocity: n.velocity,
        }))
      if (!notes.length) continue
      const program = track.programs.find((p) => p.channel === channel)?.program
      const base = track.name || (smf.format === 0 ? `Channel ${channel + 1}` : `Track ${t + 1}`)
      parts.push({
        id: `t${t}c${channel}`,
        name: channels.length > 1 && track.name ? `${base} (channel ${channel + 1})` : base,
        detail: describe(notes, program),
        notes,
        low: Math.min(...notes.map((n) => n.midi)),
        high: Math.max(...notes.map((n) => n.midi)),
        maxChord: maxChord(notes),
      })
    }
  }

  const sig = smf.timeSignatures[0]
  const meter: [number, number] = sig ? [sig.numerator, sig.denominator] : [4, 4]
  // Beats here are quarter notes, the unit the lane and the grader count in.
  const beatsPerBar = (meter[0] * 4) / meter[1]
  const end = Math.max(0, ...parts.flatMap((p) => p.notes.map((n) => n.start + n.dur)))
  const bars = Math.max(1, Math.ceil(end / beatsPerBar - 1e-6))
  const all = parts.flatMap((p) => p.notes)
  const piece: MidiPiece = {
    kind: 'midi',
    name: fileName,
    key: detectKey(all, smf.keySignatures[0]),
    bpm: Math.round(smf.tempos[0]?.bpm ?? 120),
    beatsPerBar,
    meter,
    bars,
    parts,
    chosen: parts.map((p) => ({ part: p.id, hand: defaultHand(p) })),
    sections: [],
  }
  piece.sections = splitSections(piece)
  return piece
}

/** Parts sitting mostly above middle C are for the right hand; two-handed parts that span both sides are split. */
export function defaultHand(part: PiecePart): Hand {
  const below = part.notes.filter((n) => n.midi < SPLIT_POINT).length
  const share = below / part.notes.length
  if (share > 0.2 && share < 0.8 && part.high - part.low > 24 && part.maxChord > 1) return 'split'
  return share >= 0.5 ? 'left' : 'right'
}

function notesIn(notes: PassageNote[], from: number, to: number): PassageNote[] {
  return notes.filter((n) => n.start >= from - 1e-6 && n.start < to - 1e-6)
}

function chosenNotes(piece: MidiPiece): PassageNote[] {
  const ids = new Set(piece.chosen.map((c) => c.part))
  return piece.parts.filter((p) => ids.has(p.id)).flatMap((p) => p.notes)
}

/** A section's notes as a comparable fingerprint: pitch and position within the section. */
function fingerprint(notes: PassageNote[], offset: number): string {
  return notes
    .map((n) => `${n.midi}@${Math.round((n.start - offset) * 24)}`)
    .sort()
    .join(',')
}

/**
 * Splits the music into sections short enough to learn in one sitting: eight bars, or four (then two) when the
 * music is busy. A section that repeats an earlier one note for note says so.
 */
export function splitSections(piece: MidiPiece): Section[] {
  const notes = chosenNotes(piece)
  const beats = piece.beatsPerBar
  const steps = (from: number, to: number) =>
    new Set(notesIn(notes, from * beats, to * beats).map((n) => Math.round(n.start * 24))).size
  let length = 8
  for (const candidate of [8, 4, 2]) {
    length = candidate
    let busiest = 0
    for (let b = 0; b < piece.bars; b += candidate) busiest = Math.max(busiest, steps(b, b + candidate))
    if (busiest <= 48) break
  }
  const sections: Section[] = []
  const prints: string[] = []
  for (let b = 0; b < piece.bars; b += length) {
    const end = Math.min(piece.bars, b + length)
    const inside = notesIn(notes, b * beats, end * beats)
    if (!inside.length) continue
    const print = fingerprint(inside, b * beats)
    const repeat = prints.indexOf(print)
    const range = end - b === 1 ? `Bar ${b + 1}` : `Bars ${b + 1}–${end}`
    const earlier = sections[repeat]
    sections.push({
      name: earlier ? `${range}, a repeat of ${earlier.name.split(',')[0]?.toLowerCase()}` : range,
      start: b,
      end,
    })
    prints.push(print)
  }
  return sections
}

const BAND_NAMES: Record<number, string[]> = {
  2: ['lower notes', 'upper notes'],
  3: ['low notes', 'middle notes', 'high notes'],
}

/** Splits notes at their middle pitch until every slice fits the keyboard by octave shifts alone. */
function bands(notes: PassageNote[], range: [number, number]): PassageNote[][] {
  if (!notes.length) return []
  const midis = notes.map((n) => n.midi)
  if (fitToRange(midis, range).fits) return [notes]
  const sorted = [...midis].sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)] ?? 60
  const lower = notes.filter((n) => n.midi < median)
  const upper = notes.filter((n) => n.midi >= median)
  // A part that can't be divided any further (a single pitch) always fits, so this always ends.
  if (!lower.length || !upper.length) return [notes]
  return [...bands(lower, range), ...bands(upper, range)]
}

/** Every pass of one part, for the chosen hand, sized for this keyboard. */
export function partPasses(part: PiecePart, hand: Hand, range: [number, number]): Pass[] {
  const groups: { hand: 'right' | 'left'; notes: PassageNote[]; label?: string }[] =
    hand === 'split'
      ? [
          { hand: 'left', notes: part.notes.filter((n) => n.midi < SPLIT_POINT), label: 'left hand' },
          { hand: 'right', notes: part.notes.filter((n) => n.midi >= SPLIT_POINT), label: 'right hand' },
        ]
      : [{ hand, notes: part.notes }]
  return groups.flatMap((g) => {
    const slices = bands(g.notes, range)
    const names = BAND_NAMES[slices.length]
    return slices.map((notes, i) => {
      const extra = [
        g.label,
        slices.length > 1 ? (names?.[i] ?? `part ${i + 1} of ${slices.length}`) : undefined,
      ].filter(Boolean)
      return {
        title: extra.length ? `${part.name}, ${extra.join(', ')}` : part.name,
        part: part.id,
        hand: g.hand,
        notes,
      }
    })
  })
}

/** All passes for the chosen parts, in the order chosen. */
export function piecePasses(piece: MidiPiece, range: [number, number]): Pass[] {
  return piece.chosen.flatMap((c) => {
    const part = piece.parts.find((p) => p.id === c.part)
    return part ? partPasses(part, c.hand, range) : []
  })
}

/** How a part fits this keyboard, in a few words, for the import screen. */
export function fitText(
  part: PiecePart,
  hand: Hand,
  range: [number, number],
): { text: string; easy: boolean } {
  const passes = partPasses(part, hand, range)
  const count = passes.length
  const words = ['', 'one', 'two', 'three', 'four', 'five']
  if (count === 1) {
    const shift = fitToRange(
      part.notes.map((n) => n.midi),
      range,
    ).shift
    if (shift === 0) return { text: 'Fits as it is', easy: true }
    const octaves = Math.abs(shift / 12)
    return {
      text: `Fits ${octaves === 1 ? 'an octave' : `${words[octaves] ?? octaves} octaves`} ${shift > 0 ? 'higher' : 'lower'}`,
      easy: true,
    }
  }
  return { text: `Played in ${words[count] ?? count} passes`, easy: hand !== 'split' && count <= 2 }
}

/** The unit id progress is recorded against: one per section. */
export function unitId(section: number): string {
  return `s${section}`
}

/** A section of a piece as a session: each pass in turn, with the others drawn behind it as ghosts. */
export function sectionSession(
  piece: MidiPiece,
  pieceId: string | undefined,
  sectionIndex: number,
  range: [number, number],
): SessionConfig {
  const section = piece.sections[sectionIndex] ?? piece.sections[0]
  if (!section) throw new Error('This piece has no sections to play.')
  const from = section.start * piece.beatsPerBar
  const to = section.end * piece.beatsPerBar
  const passes = piecePasses(piece, range)
    .map((p) => ({ ...p, notes: notesIn(p.notes, from, to).map((n) => ({ ...n, start: n.start - from })) }))
    .filter((p) => p.notes.length)
  const items: SessionItem[] = passes.map((pass, i) => ({
    spec: {
      kind: 'passage',
      title: pass.title,
      key: piece.key,
      notes: pass.notes,
      ghosts: passes.filter((_, j) => j !== i).flatMap((p) => p.notes),
      beatsPerBar: piece.beatsPerBar,
      tempo: piece.bpm,
      hand: pass.hand,
    },
    instruction:
      passes.length > 1
        ? `Pass ${i + 1} of ${passes.length}: ${pass.title}, ${pass.hand} hand. The faint outlines are the other passes, so you can see where your part sits in the music. Take it slowly and get every note right; speed comes later.`
        : `${pass.title}, ${pass.hand} hand. Take it slowly and get every note right; speed comes later.`,
  }))
  return {
    title: piece.name,
    subtitle: `My music · ${section.name}`,
    items,
    mode: 'wait',
    allowTempo: true,
    returnTo: '/music',
    kind: 'practice',
    piece: pieceId ? { id: pieceId, unit: unitId(sectionIndex) } : undefined,
  }
}

/** A typed progression as a session: voice-led, twice through, in wait mode. */
export function progressionSession(piece: ProgressionPiece, pieceId: string | undefined): SessionConfig {
  return {
    title: piece.name,
    subtitle: 'My music · progression',
    items: [
      {
        spec: { kind: 'progression', key: piece.key, numerals: piece.steps, voicing: 'voiceLed', repeat: 2 },
        instruction: `Your progression in ${keyName(parseKey(piece.key))}, twice through. Each chord moves to the nearest notes of the next, so keep any note the two chords share held down and move the others as little as you can.`,
        octave: 'pitchClass',
      },
    ],
    mode: 'wait',
    allowTempo: true,
    returnTo: '/music',
    kind: 'practice',
    piece: pieceId ? { id: pieceId, unit: unitId(0) } : undefined,
  }
}

/** Share of a piece's sections played at 90% or better. */
export function pieceProgress(best: Record<string, number>, units: number): number {
  const done = Object.values(best).filter((a) => a >= 0.9).length
  return units ? Math.min(1, done / units) : 0
}
