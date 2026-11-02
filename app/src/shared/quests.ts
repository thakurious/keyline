import type { Tier } from './progress'
import { tierRank } from './rules'

/**
 * Side quests that are measured on skills alone (docs/03 §6). A sweep is one concept played in every key it has;
 * its stage is the tier that every key has reached. Shared so the achievements in the main process and the
 * course map in the renderer read progress the same way.
 */
export interface SweepDef {
  id: string
  /** Concept id from the catalogue (engine/concepts.ts). */
  concept: string
  /** How many keys the sweep covers: 12 for a scale or chord shape, 24 where major and minor both count. */
  keys: number
}

/** The circle sweeps, one per core concept. Their text lives in content/side-quests.ts. */
export const SWEEPS: SweepDef[] = [
  { id: 'major-scale', concept: 'scale.major', keys: 12 },
  { id: 'minor-scale', concept: 'scale.naturalMinor', keys: 12 },
  { id: 'major-triad', concept: 'triad.major', keys: 12 },
  { id: 'minor-triad', concept: 'triad.minor', keys: 12 },
  { id: 'chords-of-a-key', concept: 'diatonic.triads', keys: 24 },
  { id: 'sevenths-of-a-key', concept: 'diatonic.sevenths', keys: 24 },
  { id: 'pop-loop', concept: 'progression.I-V-vi-IV', keys: 12 },
  { id: 'two-five-one', concept: 'progression.ii7-V7-Imaj7', keys: 12 },
  { id: 'epic-loop', concept: 'progression.i-♭VI-♭III-♭VII', keys: 12 },
]

/** The rare-mode sweeps (docs/03 §6): each mode in all twelve keys it can start on. */
export const MODE_SWEEPS: SweepDef[] = [
  { id: 'phrygian', concept: 'scale.phrygian', keys: 12 },
  { id: 'mixolydian', concept: 'scale.mixolydian', keys: 12 },
  { id: 'locrian', concept: 'scale.locrian', keys: 12 },
]

/** Scales beyond major and minor (docs/03 §6): harmonic and melodic minor, blues, whole-tone, octatonic, Phrygian dominant. */
export const SCALE_SWEEPS: SweepDef[] = [
  { id: 'harmonic-minor', concept: 'scale.harmonicMinor', keys: 12 },
  { id: 'melodic-minor', concept: 'scale.melodicMinor', keys: 12 },
  { id: 'blues', concept: 'scale.blues', keys: 12 },
  { id: 'whole-tone', concept: 'scale.wholeTone', keys: 12 },
  { id: 'octatonic', concept: 'scale.octatonic', keys: 12 },
  { id: 'phrygian-dominant', concept: 'scale.phrygianDominant', keys: 12 },
]

/** The mode wheel: the seven modes on the white keys, each from its own note. */
export const MODE_WHEEL: string[] = [
  'scale.major@C',
  'scale.dorian@Dm',
  'scale.phrygian@Em',
  'scale.lydian@F',
  'scale.mixolydian@G',
  'scale.naturalMinor@Am',
  'scale.locrian@Bm',
]

export type SweepStage = Exclude<Tier, 'platinum'>
export const SWEEP_STAGES: SweepStage[] = ['bronze', 'silver', 'gold']

/**
 * The highest stage that `keys` keys have all reached: bronze, silver or gold (platinum counts as gold), or null.
 * `tiers` holds one entry per key played so far, so a sweep with keys still untouched falls short.
 */
export function sweepStage(tiers: (Tier | null | undefined)[], keys: number): SweepStage | null {
  let reached: SweepStage | null = null
  for (const stage of SWEEP_STAGES) {
    if (tiers.filter((t) => tierRank(t) >= tierRank(stage)).length < keys) break
    reached = stage
  }
  return reached
}

/** The tiers of every key played for a concept, from skill progress keyed by skill id. */
export function sweepTiers(skills: Record<string, { tier: Tier | null }>, concept: string): (Tier | null)[] {
  return Object.entries(skills)
    .filter(([id]) => id.startsWith(`${concept}@`))
    .map(([, s]) => s.tier)
}
