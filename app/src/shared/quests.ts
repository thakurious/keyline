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

/** The chord collection's single-shape sweeps (docs/03 §6): augmented, diminished seventh, half-diminished. */
export const CHORD_SWEEPS: SweepDef[] = [
  { id: 'augmented', concept: 'triad.aug', keys: 12 },
  { id: 'diminished-seventh', concept: 'chord.dim7', keys: 12 },
  { id: 'half-diminished', concept: 'chord.m7b5', keys: 12 },
]

/** The roots a chord set is collected on, all in the first ring. */
export const COLLECTION_ROOTS = ['C', 'F', 'G']

/** The rest of the chord collection: families played on a few roots rather than all twelve. */
export const CHORD_SETS: { id: string; concepts: string[] }[] = [
  { id: 'ninths', concepts: ['chord.maj9', 'chord.dom9', 'chord.m9'] },
  { id: 'elevenths', concepts: ['chord.dom11', 'chord.m11'] },
  { id: 'thirteenths', concepts: ['chord.maj13', 'chord.dom13', 'chord.m13'] },
  { id: 'altered', concepts: ['chord.dom7b9', 'chord.dom7s9', 'chord.dom7s5', 'chord.dom7b5'] },
  { id: 'quartal', concepts: ['chord.quartal3', 'chord.quartal4'] },
  { id: 'polychords', concepts: ['chord.polyWhole', 'chord.polyFlat7', 'chord.polyTritone'] },
]

/** Skill ids of a chord set: every chord on every collection root. */
export function chordSetSkills(set: { concepts: string[] }): string[] {
  return set.concepts.flatMap((c) => COLLECTION_ROOTS.map((r) => `${c}@${r}`))
}

/** The harmony lab's sweeps (docs/03 §6): a chord or move played from every key of its mode. */
export const HARMONY_SWEEPS: SweepDef[] = [
  { id: 'secondary-dominants', concept: 'progression.I-V7/V-V7-I', keys: 12 },
  { id: 'tritone-substitution', concept: 'progression.ii7-♭II7-Imaj7', keys: 12 },
  { id: 'neapolitan', concept: 'progression.i-N6-V-i', keys: 12 },
  { id: 'augmented-sixth', concept: 'progression.i-Ger+6-V-i', keys: 12 },
]

/**
 * Modulations from C, each a progression that changes key part-way: a step in another key is written "G:ii".
 * Four of them go through a pivot chord, the one chord that belongs to both keys, and the last has none.
 */
export const MODULATIONS: { id: string; numerals: string[] }[] = [
  { id: 'dominant', numerals: ['I', 'vi', 'G:ii', 'G:V7', 'G:I'] },
  { id: 'subdominant', numerals: ['I', 'ii', 'F:V7', 'F:I'] },
  { id: 'relative', numerals: ['I', 'IV', 'Am:V7', 'Am:i'] },
  { id: 'parallel', numerals: ['I', 'V', 'Cm:V', 'Cm:i'] },
  { id: 'lift', numerals: ['I', 'V7', 'D:V7', 'D:I'] },
]

/** One four-bar tune in C over three sets of chords: plain, with a secondary dominant, with a tritone substitute. */
export const REHARMONISATIONS: { id: string; numerals: string[] }[] = [
  { id: 'plain', numerals: ['I', 'IV', 'V7', 'I'] },
  { id: 'secondary', numerals: ['I', 'V7/V', 'V7', 'I'] },
  { id: 'tritone', numerals: ['I', 'IV', '♭II7', 'I'] },
]

/** Skill id of a progression in a key, as the progression generator records it. */
export function progressionSkill(numerals: string[], key: string): string {
  return `progression.${numerals.join('-')}@${key}`
}

/** The harmony lab's sets: the modulations, and the three ways of setting one tune. */
export const HARMONY_SETS: { id: string; skills: string[] }[] = [
  { id: 'modulation', skills: MODULATIONS.map((m) => progressionSkill(m.numerals, 'C')) },
  { id: 'reharmonising', skills: REHARMONISATIONS.map((m) => progressionSkill(m.numerals, 'C')) },
]

/**
 * The ear trials (docs/03 §6): ladders of things to hear and play back, easiest first. Every rung is a skill that
 * plays six of its kind with the notes hidden; a ladder is finished when every rung is.
 */
export const EAR_LADDERS: { id: string; skills: string[] }[] = [
  {
    id: 'intervals',
    skills: ['P8', 'P5', 'M3', 'm3', 'P4', 'M2', 'M6', 'm6', 'm2', 'm7', 'M7', 'TT'].map(
      (i) => `ear.interval.${i}`,
    ),
  },
  {
    id: 'chords',
    skills: ['major', 'minor', 'dim', 'aug', 'maj7', 'dom7', 'm7', 'm7b5', 'dim7'].map(
      (q) => `ear.chord.${q}`,
    ),
  },
  {
    id: 'progressions',
    skills: [
      'ear.progression.I-IV-V-I@C',
      'ear.progression.I-V-vi-IV@C',
      'ear.progression.vi-IV-I-V@C',
      'ear.progression.ii-V-I@C',
      'ear.progression.i-iv-V-i@Am',
      'ear.progression.i-♭VI-♭III-♭VII@Am',
    ],
  },
  {
    id: 'dictation',
    skills: [
      'ear.dictation.3@C',
      'ear.dictation.4@C',
      'ear.dictation.4@Am',
      'ear.dictation.5@G',
      'ear.dictation.6@Dm',
      'ear.dictation.8@F',
    ],
  },
]

/**
 * The tempo trials (docs/03 §6): one core skill played clean and on the beat at a rising ladder of tempos. A rung is
 * cleared when the skill's best clean tempo has reached it, so the ladder is read from `bestTempo` alone.
 */
export const TRIALS: { id: string; skill: string; rungs: number[] }[] = [
  { id: 'major-scale', skill: 'scale.major@C', rungs: [60, 80, 100, 120, 140, 160] },
  { id: 'minor-scale', skill: 'scale.naturalMinor@Am', rungs: [60, 80, 100, 120, 140, 160] },
  { id: 'chords-of-c', skill: 'diatonic.triads@C', rungs: [60, 72, 84, 96, 108, 120] },
  { id: 'pop-loop', skill: 'progression.I-V-vi-IV@C', rungs: [60, 72, 84, 96, 108, 120] },
  { id: 'epic-loop', skill: 'progression.i-♭VI-♭III-♭VII@Am', rungs: [60, 72, 84, 96, 108, 120] },
]

/** How many rungs of a ladder the best tempo has cleared. */
export function clearedRungs(best: number | null | undefined, rungs: number[]): number {
  return best ? rungs.filter((r) => best >= r).length : 0
}

/** A trial's stage: bronze after a third of the rungs, silver after two thirds, gold with every one. */
export function trialStage(best: number | null | undefined, rungs: number[]): SweepStage | null {
  const cleared = clearedRungs(best, rungs)
  if (cleared >= rungs.length) return 'gold'
  if (cleared >= Math.ceil((rungs.length * 2) / 3)) return 'silver'
  if (cleared >= Math.ceil(rungs.length / 3)) return 'bronze'
  return null
}

/** The melody library's sweeps (docs/03 §6): each public-domain tune in every key. The tunes are in content/melodies.ts. */
export const TUNE_SWEEPS: SweepDef[] = [
  'ode-to-joy',
  'twinkle',
  'frere-jacques',
  'amazing-grace',
  'silent-night',
].map((id) => ({ id, concept: `melody.tune.${id}`, keys: 12 }))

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
