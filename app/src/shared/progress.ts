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
  /** The fastest tempo (BPM) at which the skill has been played clean and on time; null before any. */
  bestTempo: number | null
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
  /** Mood Codex entries unlocked, by entry id: when, and whether the player has opened the entry since. */
  codex: Record<string, CodexUnlock>
  /** The player's own music (imported MIDI files and typed progressions), newest first, without the notes. */
  pieces: PieceSummary[]
}

export interface CodexUnlock {
  at: string
  seen: boolean
}

/** A piece in My music. The notes themselves are loaded on demand with `loadPiece`. */
export interface PieceSummary {
  id: string
  name: string
  source: 'midi' | 'progression'
  /** One line for the library list: "MIDI · D minor · 3 parts". */
  meta: string
  /** How many things there are to practise in it (sections × passes, or 1 for a progression). */
  units: number
  /** Best accuracy (0–1) per unit played, by unit id. */
  best: Record<string, number>
  createdAt: string
  playedAt: string | null
}

/** A piece as the renderer saves it. `data` is the renderer's own piece format, stored as JSON. */
export interface PieceInput {
  name: string
  source: 'midi' | 'progression'
  meta: string
  units: number
  data: Record<string, unknown>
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
  codex: {},
  pieces: [],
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
  /** The tempo (BPM) the exercise was played at, for a tempo-mode attempt. */
  bpm?: number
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
  /** A piece from My music, and which part of it (a section and pass) this session played. */
  piece?: { id: string; unit: string }
  /** Missions this session proved at the two-star standard (a playing warm-up), completed as tested out. */
  testOuts?: string[]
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

/** A take kept for the player's film (docs/04 §5.2): the notes as played, in beats, so any instrument can play them. */
export interface FilmNote {
  midi: number
  /** Start and length in beats at the take's tempo. */
  start: number
  dur: number
  velocity: number
}

export interface FilmTakeInput {
  /** The reel, `1` to `5` for the Acts, `M` for the Modulation reel. */
  reel: string
  /** What the take is within the reel: `opening`, `pass:0`, `layer:strings`. */
  slot: string
  tempo: number
  /** Better takes replace worse ones in the same slot. */
  score: number
  notes: FilmNote[]
  /** The raw take (see `renderer/engine/take.ts`), kept for MIDI export of the opening. */
  raw?: unknown
}

export interface FilmTake extends FilmTakeInput {
  /** `first` is the first take ever made in this slot and never changes; `best` is the best so far. */
  kind: 'first' | 'best'
  at: string
}

/** A film the player made with the composer: only its choices are kept, because the same choices give the same film. */
export interface FilmProject {
  id: string
  title: string
  /** The composer's choices (genre, mood, key, reels, seed). */
  params: Record<string, unknown>
  createdAt: string
}

export interface FilmProjectInput {
  title: string
  params: Record<string, unknown>
}
