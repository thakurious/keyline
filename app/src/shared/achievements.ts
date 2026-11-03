import type { Snapshot, Tier } from './progress'
import {
  CHORD_SETS,
  CHORD_SWEEPS,
  chordSetSkills,
  EAR_LADDERS,
  HARMONY_SETS,
  HARMONY_SWEEPS,
  MODE_SWEEPS,
  MODE_WHEEL,
  SCALE_SWEEPS,
  SWEEP_STAGES,
  SWEEPS,
  type SweepDef,
  type SweepStage,
  sweepStage,
  sweepTiers,
  TRIALS,
  TUNE_SWEEPS,
  trialStage,
} from './quests'
import { computeStreak, tierRank } from './rules'
import { coreSkills, territoryCount } from './territory'

export { coreSkills } from './territory'

export const RING_ONE = ['C', 'G', 'F', 'Am', 'Em', 'Dm']

export interface AchievementContext {
  snapshot: Snapshot
  goalMinutes: number
  today: string
}

export interface AchievementDef {
  id: string
  title: string
  description: string
  tier: Exclude<Tier, never>
  /** An icon name from the app's icon set. */
  icon: string
  /** Progress towards it, as [value, target]. Earned when value ≥ target. */
  progress: (c: AchievementContext) => [number, number]
}

const count = (c: AchievementContext, key: string) => c.snapshot.counters[key] ?? 0
const missionsAt = (c: AchievementContext, stars: number) =>
  Object.values(c.snapshot.missions).filter((m) => m.stars >= stars).length
const skillsAt = (c: AchievementContext, tier: Tier) =>
  Object.values(c.snapshot.skills).filter((s) => tierRank(s.tier) >= tierRank(tier)).length
const coreDoneIn = (c: AchievementContext, key: string) =>
  coreSkills(key).every((s) => tierRank(c.snapshot.skills[`${s.concept}@${key}`]?.tier) >= 1)

/** How many circle sweeps (docs/03 §6) have every key at this stage or better. */
const sweepsAt = (c: AchievementContext, stage: SweepStage, defs: SweepDef[] = SWEEPS) =>
  defs.filter((w) => {
    const reached = sweepStage(sweepTiers(c.snapshot.skills, w.concept), w.keys)
    return reached !== null && SWEEP_STAGES.indexOf(reached) >= SWEEP_STAGES.indexOf(stage)
  }).length

/** How many chord-collection sets (docs/03 §6) have every chord played cleanly on every collection root. */
const setsDone = (c: AchievementContext) =>
  CHORD_SETS.filter((set) => chordSetSkills(set).every((id) => tierRank(c.snapshot.skills[id]?.tier) >= 1))
    .length

/** Harmony-lab quests finished at bronze: sweeps with every key, sets with every skill. */
const labDone = (c: AchievementContext) =>
  sweepsAt(c, 'bronze', HARMONY_SWEEPS) +
  HARMONY_SETS.filter((set) => set.skills.every((id) => tierRank(c.snapshot.skills[id]?.tier) >= 1)).length

/** Ear ladders (docs/03 §6) with every rung played cleanly. */
const laddersDone = (c: AchievementContext) =>
  EAR_LADDERS.filter((l) => l.skills.every((id) => tierRank(c.snapshot.skills[id]?.tier) >= 1)).length

/** Tempo trials (docs/03 §6) at this stage or better. */
const trialsAt = (c: AchievementContext, stage: SweepStage) =>
  TRIALS.filter((t) => {
    const reached = trialStage(c.snapshot.skills[t.skill]?.bestTempo, t.rungs)
    return reached !== null && SWEEP_STAGES.indexOf(reached) >= SWEEP_STAGES.indexOf(stage)
  }).length

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-notes',
    title: 'First Notes',
    description: 'Complete your first mission.',
    tier: 'bronze',
    icon: 'note',
    progress: (c) => [missionsAt(c, 1), 1],
  },
  {
    id: 'clean-sheet',
    title: 'Clean Sheet',
    description: 'Earn three stars on a mission: every step right first time.',
    tier: 'bronze',
    icon: 'star',
    progress: (c) => [missionsAt(c, 3), 1],
  },
  {
    id: 'perfectionist',
    title: 'Perfectionist',
    description: 'Earn three stars on five missions.',
    tier: 'silver',
    icon: 'star',
    progress: (c) => [missionsAt(c, 3), 5],
  },
  {
    id: 'proved-it',
    title: 'Proved It',
    description: 'Complete a mission with Prove it.',
    tier: 'bronze',
    icon: 'check',
    progress: (c) => [Object.values(c.snapshot.missions).filter((m) => m.testedOut).length, 1],
  },
  {
    id: 'title-card',
    title: 'Title Card',
    description: 'Score your first Cue.',
    tier: 'silver',
    icon: 'sparkle',
    progress: (c) => [(c.snapshot.missions['1.C']?.stars ?? 0) > 0 ? 1 : 0, 1],
  },
  {
    id: 'long-road-home',
    title: 'The Long Road Home',
    description: 'Score the Cue at the end of Act II.',
    tier: 'gold',
    icon: 'sparkle',
    progress: (c) => [(c.snapshot.missions['2.C']?.stars ?? 0) > 0 ? 1 : 0, 1],
  },
  {
    id: 'hundred-clean',
    title: 'A Hundred Clean Notes',
    description: 'Play a hundred notes in exercises with no wrong notes.',
    tier: 'bronze',
    icon: 'piano',
    progress: (c) => [count(c, 'cleanNotes'), 100],
  },
  {
    id: 'thousand-clean',
    title: 'A Thousand Clean Notes',
    description: 'Play a thousand notes in exercises with no wrong notes.',
    tier: 'gold',
    icon: 'piano',
    progress: (c) => [count(c, 'cleanNotes'), 1000],
  },
  {
    id: 'silver-lining',
    title: 'Silver Lining',
    description: 'Take a skill to silver: clean on three different days.',
    tier: 'silver',
    icon: 'layers',
    progress: (c) => [skillsAt(c, 'silver'), 1],
  },
  {
    id: 'in-time',
    title: 'In Time',
    description: 'Take a skill to gold: clean at tempo, twice.',
    tier: 'gold',
    icon: 'metronome',
    progress: (c) => [skillsAt(c, 'gold'), 1],
  },
  {
    id: 'kept',
    title: 'Kept',
    description: 'Take a skill to platinum: remembered through a month of reviews.',
    tier: 'platinum',
    icon: 'trophy',
    progress: (c) => [skillsAt(c, 'platinum'), 1],
  },
  {
    id: 'ring-one',
    title: 'Ring One',
    description: 'Play the core set of all six Ring 1 keys cleanly.',
    tier: 'gold',
    icon: 'map',
    progress: (c) => [RING_ONE.filter((k) => coreDoneIn(c, k)).length, RING_ONE.length],
  },
  {
    id: 'week-one',
    title: 'Week One',
    description: 'Reach your daily goal seven days in a row.',
    tier: 'silver',
    icon: 'flame',
    progress: (c) => [computeStreak(c.snapshot.days, c.goalMinutes, c.today).best, 7],
  },
  {
    id: 'thirty-nights',
    title: 'Thirty Nights',
    description: 'Reach your daily goal thirty days in a row.',
    tier: 'platinum',
    icon: 'flame',
    progress: (c) => [computeStreak(c.snapshot.days, c.goalMinutes, c.today).best, 30],
  },
  {
    id: 'back-for-more',
    title: 'Back for More',
    description: 'Finish ten review sessions.',
    tier: 'silver',
    icon: 'restart',
    progress: (c) => [count(c, 'reviewSessions'), 10],
  },
  {
    id: 'well-read',
    title: 'Well Read',
    description: 'Read, or show you know, five Crash Course chapters.',
    tier: 'bronze',
    icon: 'book',
    progress: (c) => [c.snapshot.chapters.length, 5],
  },
  {
    id: 'top-of-the-class',
    title: 'Top of the Class',
    description: 'Pass the check questions of all twelve Crash Course chapters.',
    tier: 'gold',
    icon: 'star',
    progress: (c) => [
      Object.entries(c.snapshot.theory).filter(([id, t]) => id.startsWith('cc.') && t.state === 'passed')
        .length,
      12,
    ],
  },
  {
    id: 'scholar',
    title: 'Scholar',
    description: 'Read twenty-five chapters of Deep Theory.',
    tier: 'silver',
    icon: 'book',
    progress: (c) => [Object.keys(c.snapshot.theory).filter((id) => id.startsWith('dt.')).length, 25],
  },
  {
    id: 'first-claim',
    title: 'Claimed Territory',
    description: 'Claim a key on the Key Map: Silver on its scale, its chords and its loop.',
    tier: 'bronze',
    icon: 'map',
    progress: (c) => [territoryCount(c.snapshot.skills), 1],
  },
  {
    id: 'cartographer',
    title: 'Cartographer',
    description: 'Claim twelve of the 24 keys.',
    tier: 'silver',
    icon: 'map',
    progress: (c) => [territoryCount(c.snapshot.skills), 12],
  },
  {
    id: 'the-whole-map',
    title: 'The Whole Map',
    description: 'Claim all 24 keys, major and minor.',
    tier: 'gold',
    icon: 'map',
    progress: (c) => [territoryCount(c.snapshot.skills), 24],
  },
  {
    id: 'the-crown',
    title: 'Crowned',
    description: 'Take a key to Platinum on all of its core skills and plant a flag there.',
    tier: 'platinum',
    icon: 'trophy',
    progress: (c) => [territoryCount(c.snapshot.skills, 'crowned'), 1],
  },
  {
    id: 'circle-walker',
    title: 'Circle Walker',
    description: 'Play one thing cleanly in every key of the circle: bronze on a circle sweep.',
    tier: 'silver',
    icon: 'map',
    progress: (c) => [sweepsAt(c, 'bronze'), 1],
  },
  {
    id: 'all-the-way-round',
    title: 'All the Way Round',
    description: 'Take every circle sweep to bronze.',
    tier: 'gold',
    icon: 'map',
    progress: (c) => [sweepsAt(c, 'bronze'), SWEEPS.length],
  },
  {
    id: 'steady-hands',
    title: 'Steady Hands',
    description: 'Take a circle sweep to silver: every key clean on three different days.',
    tier: 'gold',
    icon: 'layers',
    progress: (c) => [sweepsAt(c, 'silver'), 1],
  },
  {
    id: 'golden-circle',
    title: 'The Golden Circle',
    description: 'Take a circle sweep to gold: every key clean at tempo, twice.',
    tier: 'platinum',
    icon: 'metronome',
    progress: (c) => [sweepsAt(c, 'gold'), 1],
  },
  {
    id: 'wheel-of-modes',
    title: 'The Wheel of Modes',
    description: 'Play all seven modes on the white keys cleanly: bronze on the mode wheel.',
    tier: 'silver',
    icon: 'sparkle',
    progress: (c) => [
      MODE_WHEEL.filter((id) => tierRank(c.snapshot.skills[id]?.tier) >= 1).length,
      MODE_WHEEL.length,
    ],
  },
  {
    id: 'off-the-beaten-mode',
    title: 'Off the Beaten Mode',
    description: 'Take Phrygian, Mixolydian and Locrian to bronze in all twelve keys.',
    tier: 'gold',
    icon: 'map',
    progress: (c) => [sweepsAt(c, 'bronze', MODE_SWEEPS), MODE_SWEEPS.length],
  },
  {
    id: 'beyond-major-and-minor',
    title: 'Beyond Major and Minor',
    description:
      'Take one of the other scales (harmonic or melodic minor, blues, whole-tone, octatonic, Phrygian dominant) to bronze in all twelve keys.',
    tier: 'silver',
    icon: 'sparkle',
    progress: (c) => [sweepsAt(c, 'bronze', SCALE_SWEEPS), 1],
  },
  {
    id: 'every-scale-in-the-book',
    title: 'Every Scale in the Book',
    description: 'Take all six of the other scales to bronze in all twelve keys.',
    tier: 'platinum',
    icon: 'book',
    progress: (c) => [sweepsAt(c, 'bronze', SCALE_SWEEPS), SCALE_SWEEPS.length],
  },
  {
    id: 'chord-collector',
    title: 'Chord Collector',
    description:
      'Play every chord of one family in the chord collection (ninths, elevenths, thirteenths, altered dominants, quartal chords or polychords) cleanly.',
    tier: 'silver',
    icon: 'layers',
    progress: (c) => [setsDone(c), 1],
  },
  {
    id: 'whole-collection',
    title: 'The Whole Collection',
    description:
      'Finish every family in the chord collection, and take augmented, diminished seventh and half-diminished chords to bronze in all twelve keys.',
    tier: 'platinum',
    icon: 'trophy',
    progress: (c) => [
      setsDone(c) + sweepsAt(c, 'bronze', CHORD_SWEEPS),
      CHORD_SETS.length + CHORD_SWEEPS.length,
    ],
  },
  {
    id: 'in-the-lab',
    title: 'In the Lab',
    description: 'Finish one quest in the harmony lab: every key of a sweep, or every piece of a set.',
    tier: 'silver',
    icon: 'sparkle',
    progress: (c) => [labDone(c), 1],
  },
  {
    id: 'harmony-nerd',
    title: 'Harmony Nerd',
    description: 'Finish every quest in the harmony lab.',
    tier: 'platinum',
    icon: 'trophy',
    progress: (c) => [labDone(c), HARMONY_SWEEPS.length + HARMONY_SETS.length],
  },
  {
    id: 'good-ear',
    title: 'Good Ear',
    description: 'Climb one ear ladder to the top: every rung played back by ear without a wrong note.',
    tier: 'silver',
    icon: 'ear',
    progress: (c) => [laddersDone(c), 1],
  },
  {
    id: 'big-ears',
    title: 'Big Ears',
    description:
      'Climb all four ear ladders: intervals, chord qualities, progressions and melodic dictation.',
    tier: 'gold',
    icon: 'ear',
    progress: (c) => [laddersDone(c), EAR_LADDERS.length],
  },
  {
    id: 'on-the-beat',
    title: 'On the Beat',
    description:
      'Clear a third of a tempo trial: a core skill played clean and on the beat at rising speeds.',
    tier: 'silver',
    icon: 'metronome',
    progress: (c) => [trialsAt(c, 'bronze'), 1],
  },
  {
    id: 'full-speed',
    title: 'Full Speed',
    description: 'Clear every tempo of a tempo trial, clean and on the beat.',
    tier: 'gold',
    icon: 'metronome',
    progress: (c) => [trialsAt(c, 'gold'), 1],
  },
  {
    id: 'metronome-mind',
    title: 'Metronome Mind',
    description: 'Clear every tempo of all five tempo trials.',
    tier: 'platinum',
    icon: 'metronome',
    progress: (c) => [trialsAt(c, 'gold'), TRIALS.length],
  },
  {
    id: 'songbook',
    title: 'Songbook',
    description: 'Play one tune of the melody library in all twelve keys.',
    tier: 'silver',
    icon: 'note',
    progress: (c) => [sweepsAt(c, 'bronze', TUNE_SWEEPS), 1],
  },
  {
    id: 'whole-songbook',
    title: 'The Whole Songbook',
    description: 'Play every tune of the melody library in all twelve keys.',
    tier: 'platinum',
    icon: 'note',
    progress: (c) => [sweepsAt(c, 'bronze', TUNE_SWEEPS), TUNE_SWEEPS.length],
  },
  {
    id: 'celesta',
    title: 'Bells in the Score',
    description: 'Score the Cue at the end of Act III, The Letter, and unlock the celesta in Settings.',
    tier: 'silver',
    icon: 'sparkle',
    progress: (c) => [(c.snapshot.missions['3.C']?.stars ?? 0) > 0 ? 1 : 0, 1],
  },
  {
    id: 'choir',
    title: 'The Voices Join',
    description: 'Score the Cue at the end of Act V, Main Titles, and unlock the choir in Settings.',
    tier: 'gold',
    icon: 'sparkle',
    progress: (c) => [(c.snapshot.missions['5.C']?.stars ?? 0) > 0 ? 1 : 0, 1],
  },
  {
    id: 'weekly-regular',
    title: 'Challenge Accepted',
    description: 'Finish a weekly challenge: one idea, played clean in every key it was set for.',
    tier: 'silver',
    icon: 'flame',
    progress: (c) => [count(c, 'weeklyChallenges'), 1],
  },
  {
    id: 'month-of-weeks',
    title: 'A Month of Mondays',
    description: 'Finish four weekly challenges.',
    tier: 'gold',
    icon: 'flame',
    progress: (c) => [count(c, 'weeklyChallenges'), 4],
  },
]

/** Achievements earned by this snapshot that weren't earned before. */
export function newlyEarned(c: AchievementContext): string[] {
  return ACHIEVEMENTS.filter((a) => {
    if (c.snapshot.achievements[a.id]) return false
    const [value, target] = a.progress(c)
    return value >= target
  }).map((a) => a.id)
}
