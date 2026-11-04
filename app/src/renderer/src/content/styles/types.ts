import type { PlayRole } from '@/content/instruments/capabilities'
import type { SectionKind } from '@/engine/music/score'
import type { ScaleName } from '@/engine/music/theory'

/**
 * A style pack: everything the engine knows about a genre, as data. The engine never invents material of its own; it chooses
 * from, and varies, what a pack holds. To add a genre, write another pack (docs/09 section 4.4).
 */

/** What a stretch of music is doing: the function it serves (an intro, a build, a chorus), named by the style. */
export type Scene = string
/** The feeling asked for, named by the style. */
export type Mood = string

/** The family of progressions a scale uses. */
export type HarmonyFamily = 'major' | 'lydian' | 'dorian' | 'minor'
type Loops = readonly (readonly string[])[]

export interface SectionPlan {
  kind: SectionKind
  /** An `open` ending leans forward and a `close` one comes home. */
  cadence: 'open' | 'close'
  /** Semitones the section is lifted above the reel's key. */
  lift?: number
  bars: number
  /** 0 (hushed) to 1 (full): decides which parts are playing. */
  energy: number
}

/** One instrument's job in a scene, and the figure it plays. */
export interface PartTemplate {
  id: string
  label: string
  instrument: string
  role: PlayRole
  /** The name of a figure in `engine/music/figures.ts`. */
  figure: string
  /** Plays only when the section's energy is at least this. */
  minEnergy?: number
  /** Enters this many bars into the section. */
  fromBar?: number
  /** Notes are written this many semitones higher (a double an octave up is 12). */
  transpose?: number
  /** Register for a figure that voices chords: lowest and highest note. */
  register?: [number, number]
  velocity?: number
  /** Extra loudness in the mix, in dB, on top of what the part's job calls for: a double sits a little behind the tune. */
  level?: number
}

export interface MelodyProfile {
  /** The widest the tune should be over a phrase, in semitones (the research and craft guides agree it is narrow). */
  range: [number, number]
  /** The share of moves that should be steps rather than leaps. */
  stepShare: [number, number]
}

export interface StylePack {
  id: string
  label: string
  blurb: string
  moods: { id: Mood; label: string; blurb: string }[]
  /** The scenes of a set, in order, for each mood and length: a film's reels, a song's sections. */
  arcs: Record<Mood, Record<3 | 4 | 5, Scene[]>>
  /** The names shown for each scene. */
  sceneLabel: Record<Scene, string>
  /** The scale each scene is written in, for each mood. */
  scaleFor: Record<Mood, Record<Scene, ScaleName>>
  /** Off-beat eighths are pushed late by this many beats (about 0.17 is a full swing). */
  swing?: number
  /** The rhythms a hook can have, if the style wants its own. */
  hookRhythms?: readonly (readonly number[])[]
  family: Record<string, HarmonyFamily>
  /** Tempo in BPM for each mood, and how each scene moves it. */
  tempo: Record<Mood, [number, number]>
  sceneTempo: Record<Scene, number>
  progressions: Record<HarmonyFamily, { statement: Loops; contrast: Loops }>
  cadences: Record<HarmonyFamily, { open: Loops; close: Loops }>
  /** Richer versions of a plain chord, each with the chance of being used: a V that becomes V7, a IV that becomes IVmaj7. */
  colour: Record<HarmonyFamily, Record<string, readonly (readonly [string, number])[]>>
  forms: Record<Scene, SectionPlan[]>
  parts: Record<Scene, PartTemplate[]>
  melody: MelodyProfile
}
