import type { Mood, PartTemplate, Scene, SectionPlan, StylePack } from '@/content/styles/types'
import { arrange } from './arrange'
import type { ScaleName } from './theory'

/** What the engine is asked for: one stretch of music in a style, from a seed. */
export interface Brief {
  pack: StylePack
  mood: Mood
  scene: Scene
  /** The home key, 0 (C) to 11 (B). */
  tonic: number
  seed: number
  /** The place of this piece in the film or set it belongs to. */
  index: number
  /** Which try this is when an earlier one failed the critic. */
  attempt: number
  /** The instruments to write for, if the player chose. When absent the style's own band plays. */
  ensemble?: string[]
}

/** Where a piece is going before any note is written: its scale, speed and sections, with how full each one is. */
export interface PiecePlan {
  scale: ScaleName
  tempo: number
  sections: SectionPlan[]
  /** The parts that play in each section, decided by the section's energy. */
  parts: PartTemplate[][]
}

export function plan(brief: Brief): PiecePlan {
  const { pack, mood, scene } = brief
  const scale = pack.scaleFor[mood]?.[scene] ?? 'major'
  const [lo, hi] = pack.tempo[mood] ?? [80, 100]
  const tempo = Math.max(
    52,
    Math.min(
      132,
      Math.round(lo + (hi - lo) * (((brief.seed >>> 3) % 100) / 100) + (pack.sceneTempo[scene] ?? 0)),
    ),
  )
  const sections = pack.forms[scene] ?? []
  // The band is the style's own, or the player's choice of instruments, each part given to the one that suits it.
  const band = arrange(pack.parts[scene] ?? [], brief.ensemble)
  const parts = sections.map((s) => band.filter((p) => s.energy >= (p.minEnergy ?? 0)))
  return { scale, tempo, sections, parts }
}
