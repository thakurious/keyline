import type { FilmNote, FilmTake, FilmTakeInput } from '@shared/progress'
import { RANGES } from '@/audio/ranges'
import { missionById } from '@/content'
import type { Reel } from '@/content/film'
import { capabilityOf, type PlayRole } from '@/content/instruments/capabilities'
import { BRIGHTNESS, dbToGain, mixDb, PAN } from '@/content/instruments/mix'
import { writeSmf } from '@/midi/smf'
import type { ComposedReel } from './compose/compose'
import type { Exercise } from './exercise'
import { parseStep } from './generators/progression'
import { type Take, takeNotes } from './take'
import { voiceClose } from './theory/chord'
import { parseKey } from './theory/key'
import { midiAtOrAbove } from './theory/note'

export const BEATS_PER_BAR = 4

/** Which instrument a Cue pass is written for, from the words on its card ("Celli and basses · roots"). */
export function instrumentForPass(text: string | undefined): string {
  const t = (text ?? '').toLowerCase()
  if (t.includes('solo violin')) return 'solo-violin'
  if (t.includes('spiccato')) return 'strings-spic'
  if (t.includes('strings and choir')) return 'string-orchestra'
  if (t.includes('celesta')) return 'celesta'
  if (t.includes('horn')) return 'horn-vsco'
  if (t.includes('celli') || t.includes('cello')) return 'cellos'
  if (t.includes('violas')) return 'violas'
  if (t.includes('violin')) return 'violins'
  if (t.includes('strings')) return 'string-orchestra'
  return 'piano'
}

/** The passes of a reel's Cue, in order: what each one is called and the instrument it is written for. */
export function reelPasses(reel: Reel): { slot: string; name: string; instrument: string }[] {
  const mission = reel.cue ? missionById(reel.cue) : undefined
  return (mission?.items ?? []).map((item, i) => ({
    slot: `pass:${i}`,
    name: item.pass?.name ?? `Pass ${i + 1}`,
    instrument: instrumentForPass(item.pass?.instrument),
  }))
}

/**
 * A take as film notes. In tempo mode the notes keep the beat they were played on. In wait mode the player chose the
 * pace, so each note is placed on the grid at its target step, keeping the player's own touch (velocity).
 */
export function notesFromTake(exercise: Exercise, take: Take, tempoMode: boolean): FilmNote[] {
  const beatMs = 60000 / exercise.tempo
  const played = takeNotes(take).notes
  if (tempoMode) {
    return played.map((n) => ({
      midi: n.midi,
      start: Math.max(0, Math.round((n.start / beatMs) * 48) / 48),
      dur: Math.max(0.1, Math.round((n.dur / beatMs) * 48) / 48),
      velocity: n.velocity,
    }))
  }
  const left = [...played]
  const out: FilmNote[] = []
  for (const target of exercise.targets) {
    for (const note of target.notes) {
      const at = left.findIndex((p) => p.midi % 12 === note.midi % 12)
      const hit = at >= 0 ? left.splice(at, 1)[0] : undefined
      out.push({ midi: note.midi, start: target.start, dur: target.dur, velocity: hit?.velocity ?? 80 })
    }
  }
  return out
}

/** How well a take went, from 0 to 1: the share of notes that were played right. */
export function takeScore(hits: number, wrongNotes: number, missed: number): number {
  const total = hits + wrongNotes + missed
  return total ? hits / total : 1
}

/** Moves notes by whole octaves so they sit in the instrument's comfortable range, if it has one. */
export function fitToInstrument(notes: FilmNote[], instrument: string): FilmNote[] {
  // The range cards cover the orchestra; the capability records cover every instrument the engine writes for.
  const cap = capabilityOf(instrument)
  // Keyboards span the whole range and the player picks the octave, so only narrower instruments are fitted from the records.
  const narrow = cap && cap.range[1] - cap.range[0] < 60
  const card = RANGES[instrument] ?? (narrow ? { full: cap.range, comfortable: cap.comfortable } : undefined)
  if (!card || !notes.length) return notes
  const [low, high] = card.comfortable ?? card.full
  const mid = (low + high) / 2
  const sorted = notes.map((n) => n.midi).sort((a, b) => a - b)
  const centre = sorted[Math.floor(sorted.length / 2)] as number
  let shift = Math.round((mid - centre) / 12) * 12
  // If centring still leaves a note outside what the instrument can play, move by an octave if that helps.
  const [floor, ceiling] = card.full
  const lowest = (sorted[0] as number) + shift
  const highest = (sorted.at(-1) as number) + shift
  if (lowest < floor && highest + 12 <= ceiling) shift += 12
  else if (highest > ceiling && lowest - 12 >= floor) shift -= 12
  return shift ? notes.map((n) => ({ ...n, midi: n.midi + shift })) : notes
}

/** The extra layers a reel can gain, each needing an instrument the player has earned. */
export interface LayerDef {
  id: 'strings' | 'brass' | 'choir' | 'percussion'
  label: string
  /** What it adds, in a line. */
  adds: string
  instrument: string
}

export const LAYERS: LayerDef[] = [
  {
    id: 'strings',
    label: 'String pad',
    adds: 'The chords held underneath, warm and slow.',
    instrument: 'string-orchestra',
  },
  {
    id: 'brass',
    label: 'Horn swells',
    adds: 'Roots and fifths in the horns, broad and far away.',
    instrument: 'horn-vsco',
  },
  {
    id: 'choir',
    label: 'Choir',
    adds: 'Voices on the chord tones, high above the rest.',
    instrument: 'choir',
  },
  { id: 'percussion', label: 'Timpani', adds: 'The weight of the root on each bar.', instrument: 'timpani' },
]

/** The bars a reel's generated layers cover: the progression repeated to cover at least `beats`. */
export function reelBars(reel: Reel, beats = 0): number {
  const once = reel.numerals.length
  return Math.max(once, Math.ceil(beats / BEATS_PER_BAR / once) * once)
}

/** A layer the engine writes from the reel's chords, in the layer's own register. */
export function generateLayer(reel: Reel, layer: LayerDef['id'], beats = 0): FilmNote[] {
  const key = parseKey(reel.key)
  const once = reel.numerals.map((n) => parseStep(n, key))
  const bars = reelBars(reel, beats)
  const out: FilmNote[] = []
  for (let bar = 0; bar < bars; bar++) {
    const chord = once[bar % once.length]
    if (!chord) continue
    const start = bar * BEATS_PER_BAR
    if (layer === 'percussion') {
      const root = midiAtOrAbove(chord.root, 38)
      out.push(
        { midi: root, start, dur: 1.5, velocity: 96 },
        { midi: root, start: start + 2, dur: 1, velocity: 66 },
      )
    } else if (layer === 'brass') {
      const root = midiAtOrAbove(chord.root, 45)
      out.push(
        { midi: root, start, dur: BEATS_PER_BAR, velocity: 72 },
        { midi: root + 7, start, dur: BEATS_PER_BAR, velocity: 66 },
      )
    } else {
      const floor = layer === 'choir' ? 64 : 55
      for (const n of voiceClose(chord, 0, floor))
        out.push({ midi: n.midi, start, dur: BEATS_PER_BAR, velocity: layer === 'choir' ? 56 : 62 })
    }
  }
  return fitToInstrument(out, LAYERS.find((l) => l.id === layer)?.instrument ?? '')
}

/** The best take in a slot, or the first one. */
export function takeFor(
  takes: FilmTake[],
  reel: string,
  slot: string,
  kind: FilmTake['kind'] = 'best',
): FilmTake | undefined {
  return takes.find((t) => t.reel === reel && t.slot === slot && t.kind === kind)
}

/** The length of what the player has played in a reel, in beats. */
export function playedBeats(takes: FilmTake[], reel: string): number {
  return Math.max(
    0,
    ...takes
      .filter((t) => t.reel === reel && t.kind === 'best')
      .flatMap((t) => t.notes.map((n) => n.start + n.dur)),
  )
}

/** One lane of a reel on the reel screen and in playback. */
export interface ReelLane {
  id: string
  label: string
  kind: 'opening' | 'pass' | 'layer' | 'part'
  /** `played` is the player's own take, `generated` is written by the engine, `empty` has nothing yet, `locked` waits. */
  state: 'played' | 'generated' | 'empty' | 'locked'
  /** The instrument it is heard on now: the one it is written for if earned, else the piano. */
  instrument: string
  /** The instrument it is written for. */
  wanted: string
  notes: FilmNote[]
  tempo: number
  /** For a locked lane: how to earn the instrument. */
  how?: string
  /** The player can play this lane themselves, replacing the composed one. */
  playable?: boolean
  /** How much a part asks of a player at a keyboard. */
  effort?: 'easy' | 'medium' | 'hard'
  /** What a composed lane is for, and any extra loudness in dB: the film is mixed from these. */
  role?: PlayRole
  level?: number
}

interface LaneContext {
  takes: FilmTake[]
  open: (instrument: string) => boolean
  how: (instrument: string) => string
}

/** Every lane of a reel, filled from the player's takes, the engine's generated layers, or left waiting. */
export function reelLanes(reel: Reel, { takes, open, how }: LaneContext): ReelLane[] {
  const lanes: ReelLane[] = []
  const heard = (wanted: string) => (open(wanted) ? wanted : 'piano')

  const opening = reel.id === '1' ? takeFor(takes, '1', 'opening') : undefined
  if (opening)
    lanes.push({
      id: 'opening',
      label: 'Your first take',
      kind: 'opening',
      state: 'played',
      instrument: heard('piano'),
      wanted: 'piano',
      notes: opening.notes,
      tempo: opening.tempo,
    })

  for (const pass of reelPasses(reel)) {
    const take = takeFor(takes, reel.id, pass.slot)
    lanes.push({
      id: pass.slot,
      label: pass.name,
      kind: 'pass',
      state: take ? 'played' : 'empty',
      instrument: heard(pass.instrument),
      wanted: pass.instrument,
      notes: take ? fitToInstrument(take.notes, heard(pass.instrument)) : [],
      tempo: take?.tempo ?? reel.tempo,
    })
  }

  const length = playedBeats(takes, reel.id)
  for (const layer of LAYERS) {
    const slot = `layer:${layer.id}`
    const take = takeFor(takes, reel.id, slot)
    const unlocked = open(layer.instrument)
    lanes.push({
      id: slot,
      label: layer.label,
      kind: 'layer',
      state: !unlocked ? 'locked' : take ? 'played' : 'generated',
      instrument: layer.instrument,
      wanted: layer.instrument,
      notes: !unlocked
        ? []
        : take
          ? fitToInstrument(take.notes, layer.instrument)
          : generateLayer(reel, layer.id, length),
      tempo: take?.tempo ?? reel.tempo,
      how: unlocked ? undefined : how(layer.instrument),
    })
  }
  return lanes
}

/** Lanes as sounds to schedule: notes in seconds, grouped by instrument. */
export function laneSounds(lanes: ReelLane[]): {
  instrument: string
  notes: { midi: number; start: number; dur: number; velocity: number }[]
  gain?: number
  pan?: number
  lowpass?: number
}[] {
  return lanes
    .filter((l) => l.notes.length)
    .map((l) => {
      const beat = 60 / l.tempo
      return {
        instrument: l.instrument,
        // A composed lane is mixed: balanced against the others by what it is for, and placed where the instrument sits on a stage.
        gain: l.role ? dbToGain(mixDb(l.instrument, l.role, l.level ?? 0)) : undefined,
        pan: l.role ? (PAN[l.instrument] ?? 0) : undefined,
        lowpass: l.role ? BRIGHTNESS[l.instrument] : undefined,
        notes: l.notes.map((n) => ({
          midi: n.midi,
          start: n.start * beat,
          dur: n.dur * beat,
          velocity: n.velocity,
        })),
      }
    })
}

/** How long a set of sounds lasts, in seconds. */
export function soundsLength(sounds: ReturnType<typeof laneSounds>): number {
  return Math.max(0, ...sounds.flatMap((s) => s.notes.map((n) => n.start + n.dur)))
}

const PPQ = 480

/** A reel as a MIDI file with one track for each lane, to drag into a DAW. */
export function reelToMidi(reel: { tempo: number }, lanes: ReelLane[]): Uint8Array | undefined {
  const tracks = lanes
    .filter((l) => l.notes.length)
    .map((l) => ({
      name: l.label,
      notes: l.notes.map((n) => ({
        midi: n.midi,
        velocity: n.velocity,
        // Notes are in beats of the lane's own tempo; the file has one tempo, the reel's.
        tick: Math.round(n.start * (reel.tempo / l.tempo) * PPQ),
        ticks: Math.max(1, Math.round(n.dur * (reel.tempo / l.tempo) * PPQ)),
      })),
    }))
  return tracks.length ? writeSmf({ ppq: PPQ, bpm: reel.tempo, tracks }) : undefined
}

/** What a played exercise needs for the film: the exercise, what was played, and how it went. */
export interface PlayedForFilm {
  exercise: Exercise
  take?: Take
  tempo?: boolean
  bpm?: number
  score: { hits: number; wrongNotes: number; missed: number }
}

/**
 * The takes a cleared Cue adds to its reel: one for each pass, and the final take at tempo, which replaces the last
 * pass when it went as well or better.
 */
export function cueTakes(reel: Reel, played: (PlayedForFilm | undefined)[]): FilmTakeInput[] {
  const passes = reelPasses(reel).length
  const out: FilmTakeInput[] = []
  played.forEach((p, i) => {
    if (!p?.take || passes === 0) return
    out.push({
      reel: reel.id,
      slot: `pass:${Math.min(i, passes - 1)}`,
      tempo: p.tempo ? (p.bpm ?? reel.tempo) : reel.tempo,
      score: takeScore(p.score.hits, p.score.wrongNotes, p.score.missed),
      notes: notesFromTake(p.exercise, p.take, Boolean(p.tempo)),
    })
  })
  return out
}

/** The slot a played-over lane of a generated film is kept in. */
export const laneSlot = (laneId: string) => `lane:${laneId}`

/** The key a generated film's reel is kept under, so its takes stay apart from every other film's. */
export const reelKey = (filmId: string, reelId: string) => `${filmId}:${reelId}`

/**
 * The lanes of a composed reel. Generated films are heard with the whole orchestra, as a showcase of what the
 * instruments sound like; a lane the player has played themselves replaces the composed one.
 */
export function composedLanes(reel: ComposedReel, filmId: string, takes: FilmTake[]): ReelLane[] {
  return reel.lanes.map((lane) => {
    const take = lane.playable ? takeFor(takes, reelKey(filmId, reel.id), laneSlot(lane.id)) : undefined
    return {
      id: lane.id,
      label: lane.label,
      kind: 'part',
      state: take ? 'played' : 'generated',
      instrument: lane.instrument,
      wanted: lane.instrument,
      notes: take ? fitToInstrument(take.notes, lane.instrument) : lane.notes,
      tempo: take?.tempo ?? reel.tempo,
      playable: lane.playable,
      effort: lane.effort,
      role: lane.role,
      level: lane.level,
    }
  })
}
