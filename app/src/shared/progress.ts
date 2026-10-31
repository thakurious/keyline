/**
 * Progress types shared by the main process (which stores them in SQLite) and the renderer (which shows them).
 */

export type Tier = 'bronze' | 'silver' | 'gold' | 'platinum'
export const TIERS: Tier[] = ['bronze', 'silver', 'gold', 'platinum']

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy'

export type SessionKind =
  | 'setup'
  | 'learn'
  | 'drill'
  | 'ear'
  | 'create'
  | 'cue'
  | 'review'
  | 'practice'
  | 'task'

export interface MissionProgress {
  stars: number
  bestAccuracy: number
  attempts: number
  lastPlayed: string
  testedOut: boolean
}

export interface SkillProgress {
  attempts: number
  /** Graded attempts with no wrong or missed notes. */
  clean: number
  /** Local dates (YYYY-MM-DD) with a clean attempt. */
  cleanDays: string[]
  /** Clean attempts in tempo mode with at least 90% of notes on time. */
  tempoClean: number
  /** Highest tier reached. Tiers never go down (docs/03 §9.2). */
  tier: Tier | null
  /** Spaced-repetition state (an FSRS card, serialised). */
  card: string | null
  /** When the skill is next due for review (ISO). */
  due: string | null
  firstReview: string | null
  lastReview: string | null
  lapses: number
  reviews: number
}

export interface DayStats {
  minutes: number
  /** Minutes of new material (missions), counted against the daily budget. */
  newMinutes: number
  hits: number
  notes: number
  sessions: number
  cleanNotes: number
}

export interface DailyTask {
  id: string
  kind: 'review' | 'frontier' | 'weak'
  title: string
  detail: string
  /** Skill ids the task's session plays. */
  skills: string[]
  xp: number
  done: boolean
}

export interface Snapshot {
  missions: Record<string, MissionProgress>
  skills: Record<string, SkillProgress>
  chapters: number[]
  xp: number
  /** Achievement id → ISO date earned. */
  achievements: Record<string, string>
  /** Local date → stats, for recent days. */
  days: Record<string, DayStats>
  counters: Record<string, number>
  dailyTasks: { date: string; tasks: DailyTask[] } | null
  /** Saved Practice drills, newest first. */
  presets: PracticePreset[]
  /** Theory chapters by id (`cc.9`, `dt.v1-04.02`). */
  theory: Record<string, TheoryProgress>
  /** The last placement test. */
  placement: { date: string; passed: number[] } | null
}

export interface TheoryProgress {
  /** `read`: finished the chapter. `passed`: answered its check questions well, or proved it in the placement test. */
  state: 'read' | 'passed'
  /** Share of check questions right, when they were answered. */
  score: number | null
  at: string
}

/** What finishing a chapter earned. */
export interface TheoryOutcome {
  xpGained: number
  xpBefore: number
  achievements: string[]
  snapshot: Snapshot
}

/** A Practice drill the player saved. `drill` is the Practice page's settings, kept as plain JSON. */
export interface PracticePreset {
  id: string
  name: string
  drill: Record<string, unknown>
  createdAt: string
}

export const EMPTY_SNAPSHOT: Snapshot = {
  missions: {},
  skills: {},
  chapters: [],
  xp: 0,
  achievements: {},
  days: {},
  counters: {},
  dailyTasks: null,
  presets: [],
  theory: {},
  placement: null,
}

/** One graded exercise, as the renderer reports it. */
export interface ExerciseRecord {
  skills: string[]
  hits: number
  wrongNotes: number
  missed: number
  clean: boolean
  firstTryClean: boolean
  tempo: boolean
  onTime?: number
  legatoBreaks: number
  rating: ReviewRating
  attempts: number
}

/** A finished session, as the renderer reports it. */
export interface SessionRecord {
  kind: SessionKind
  missionId?: string
  /** Number of exercises the mission has, to share its XP between them. */
  missionItems?: number
  stars: number
  accuracy: number
  proveIt?: boolean
  taskId?: string
  /** Local date the session finished (YYYY-MM-DD). */
  date: string
  startedAt: string
  endedAt: string
  /** The player's daily goal, in minutes, for streaks. */
  goalMinutes: number
  exercises: ExerciseRecord[]
}

export interface TierUp {
  skill: string
  from: Tier | null
  to: Tier
}

export interface Outcome {
  xpGained: number
  xpBefore: number
  tierUps: TierUp[]
  achievements: string[]
  snapshot: Snapshot
}
