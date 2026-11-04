import type { FilmNote } from '@shared/progress'
import type { PlayRole } from '@/content/instruments/capabilities'
import type { Effort } from './effort'
import type { Chord, ScaleName } from './theory'

/** One instrument's line through a piece. */
export interface Part {
  id: string
  label: string
  instrument: string
  role: PlayRole
  notes: FilmNote[]
  /** The player can play this part themselves. */
  playable?: boolean
  /** How much it asks of a player at a keyboard. */
  effort?: Effort
  /** Extra loudness in the mix in dB, from the style. */
  level?: number
}

/** The harmony of one stretch of the piece: a chord held from `start` for `dur` beats. */
export interface ChordEvent {
  chord: Chord
  tonic: number
  start: number
  dur: number
}

export type SectionKind = 'statement' | 'development' | 'return' | 'bridge'

export interface Section {
  kind: SectionKind
  /** First bar of the section. */
  bar: number
  bars: number
  tonic: number
  scale: ScaleName
  /** 0 (hushed) to 1 (full): how much is going on. */
  energy: number
}

/** A piece of music as the engine writes it: parts, the harmony under them, and how it is laid out in time. */
export interface Piece {
  tempo: number
  beatsPerBar: number
  tonic: number
  scale: ScaleName
  bars: number
  sections: Section[]
  chords: ChordEvent[]
  parts: Part[]
}
