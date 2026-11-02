import type { GeneratorSpec } from '@/engine/generators'
import type { KeyId } from '@/engine/theory/key'
import type { Rule } from '@/engine/unlock'

/** One exercise in a mission, with what the teacher says before it. */
export interface MissionItem {
  spec: GeneratorSpec
  instruction: string
  /** Defaults to wait mode. Rhythm work runs in tempo mode. */
  mode?: 'wait' | 'tempo'
  tempo?: number
  /** Cues: the pass this item records, for the card beside the lane. */
  pass?: { name: string; instrument: string }
  /** Earlier items of the mission to draw as ghosts and play underneath (parts built up in passes). */
  ghostsFrom?: number[]
}

export type MissionKind = 'setup' | 'learn' | 'drill' | 'ear' | 'create' | 'cue'

export interface Mission {
  /** "1.6", "2.C", "P.1". */
  id: string
  act: number
  kind: MissionKind
  title: string
  minutes: number
  /** Concept ids from the catalogue this mission teaches (engine/concepts.ts). */
  concepts: string[]
  /** Where the concept is taught, and the keys it must also be played in to complete the mission. */
  home?: KeyId
  apply?: KeyId[]
  /** Crash Course chapter that must be read (or known) first. */
  reads?: number
  /** Keyboard size needed. Every main mission works on 25 keys. */
  minKeys?: number
  /** Teacher-voice introduction, one paragraph per entry. */
  intro: string[]
  items: MissionItem[]
  /** Indices of the items that make up "Prove it". Defaults to the last two. */
  check?: number[]
  /** Overrides the default unlock rule (previous mission at 1★, plus `reads` and `minKeys`). */
  unlock?: Rule
  /** Setup missions complete through a screen rather than a session. */
  setup?: { route: string; done: 'calibrated' | 'timing' }
  /** Optional steps never become "Up next" and never block anything. */
  optional?: boolean
  allowTempo?: boolean
  /** Cues: the tempo of the final take, played once over everything recorded. */
  tempo?: number
  /** Cues: every pass at `tempo`, with no wait-mode passes and no separate final take (Cue V). */
  cueAtTempo?: boolean
  /** Deep Theory chapters behind the mission, recommended rather than required ("Theory behind this"). */
  theory?: string[]
}

export interface Act {
  id: number
  title: string
  /** One or two sentences of light composer-career framing (docs/03 §1.5). */
  framing: string
  missions: Mission[]
  /** Style paths (docs/03 §5) sit beside the Acts: the letter their mission ids start with ("E" for E.1). */
  path?: string
  /** A hardware branch (docs/03 §7): the number of keys it needs. Branches are paths too. */
  hardware?: number
}

/**
 * What a side quest asks for (docs/03 §6). Quests are measured on skills, not on mission stars, and never stand
 * in front of a main or path mission. More goals join the union as the other quest lines arrive.
 */
export type QuestGoal =
  /** A concept played in every key it has. Bronze, silver and gold are the tier every key has reached. */
  | { kind: 'sweep'; concept: string; keys: number }
  /** A short list of named skills, each played once round. The stage is the lowest tier on the list. */
  | { kind: 'set'; skills: { skill: string; label: string }[]; unit?: [string, string] }
  /** One skill played clean and on the beat at a ladder of tempos (BPM, slowest first): the tempo trials. */
  | { kind: 'trial'; skill: string; rungs: number[] }

export interface Quest {
  /** "S.major-scale". Quest ids never collide with mission ids. */
  id: string
  title: string
  minutes: number
  /** Teacher-voice introduction, one paragraph per entry. */
  intro: string[]
  goal: QuestGoal
  /** Guided first steps in wait mode for a quest that teaches something new, played before the sweep. */
  firstSteps?: MissionItem[]
  /** Deep Theory chapters behind the quest, recommended rather than required ("Theory behind this"). */
  theory?: string[]
  /** Usually a single skill at bronze (docs/03 §9.4). */
  unlock: Rule
}

/** A group of side quests on the course map. */
export interface QuestLine {
  id: string
  title: string
  framing: string
  quests: Quest[]
}
