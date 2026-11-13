import type { DayStats, SessionKind, SkillProgress, Tier } from './progress'
import { TIERS } from './progress'

// ---------------------------------------------------------------- Dates

export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86_400_000)
}

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

// ---------------------------------------------------------------- Tiers (docs/03 §9.2)

export function tierRank(tier: Tier | null | undefined): number {
  return tier ? TIERS.indexOf(tier) + 1 : 0
}

/**
 * The tier the evidence supports:
 * bronze  clean once · silver  clean on three different days · gold  clean at tempo twice ·
 * platinum  kept through reviews spanning 30+ days without a lapse (reviews only count when the skill was due).
 */
export function earnedTier(
  s: Pick<
    SkillProgress,
    'clean' | 'cleanDays' | 'tempoClean' | 'firstReview' | 'lastReview' | 'lapses' | 'reviews'
  >,
): Tier | null {
  if (
    s.firstReview &&
    s.lastReview &&
    daysBetween(s.firstReview, s.lastReview) >= 30 &&
    s.lapses === 0 &&
    s.reviews >= 4 &&
    s.clean >= 1
  )
    return 'platinum'
  if (s.tempoClean >= 2) return 'gold'
  if (s.cleanDays.length >= 3) return 'silver'
  if (s.clean >= 1) return 'bronze'
  return null
}

export function maxTier(a: Tier | null, b: Tier | null): Tier | null {
  return tierRank(a) >= tierRank(b) ? a : b
}

// ---------------------------------------------------------------- XP and ranks (docs/03 §9.9)

export const MISSION_XP: Partial<Record<SessionKind, number>> = {
  learn: 120,
  drill: 80,
  ear: 80,
  create: 150,
  cue: 400,
}

/** Repeating what you have mastered is worth less than learning something new. */
export function novelty(tier: Tier | null): number {
  if (tier === null) return 1
  return tierRank(tier) >= tierRank('gold') ? 0.1 : 0.5
}

export interface XpInput {
  kind: SessionKind
  missionItems?: number
  proveIt?: boolean
  /** Stars before and after, for a mission. */
  starsBefore: number
  starsAfter: number
  exercises: { accuracy: number; skillTiersBefore: (Tier | null)[] }[]
}

/**
 * XP = base(kind) × accuracy² × novelty, per exercise, plus 40 for each new star. Accuracy is squared so clean
 * playing is worth far more than rushed playing. "Prove it" earns half.
 */
export function sessionXp(input: XpInput): number {
  const base = MISSION_XP[input.kind]
  const perExercise = base
    ? base / Math.max(1, input.missionItems ?? input.exercises.length)
    : input.kind === 'review'
      ? 15
      : 10
  let xp = 0
  for (const ex of input.exercises) {
    const n = ex.skillTiersBefore.length ? Math.max(...ex.skillTiersBefore.map(novelty)) : 0.5
    xp += perExercise * ex.accuracy ** 2 * n
  }
  xp += Math.max(0, input.starsAfter - input.starsBefore) * 40
  if (input.proveIt) xp /= 2
  return Math.round(xp)
}

/** Level L needs 50 × (L − 1)² XP: quick early levels, slower later ones. */
export function levelFor(xp: number): { level: number; current: number; next: number } {
  const level = Math.floor(Math.sqrt(Math.max(0, xp) / 50)) + 1
  return { level, current: 50 * (level - 1) ** 2, next: 50 * level ** 2 }
}

export const RANKS: { name: string; xp: number }[] = [
  { name: 'Listener', xp: 0 },
  { name: 'Copyist', xp: 1000 },
  { name: 'Arranger', xp: 4000 },
  { name: 'Orchestrator', xp: 10000 },
  { name: 'Composer', xp: 25000 },
  { name: 'Maestro', xp: 50000 },
]

export function rankFor(xp: number): { rank: string; next?: string; nextXp?: number } {
  let i = 0
  while (i + 1 < RANKS.length && xp >= (RANKS[i + 1]?.xp ?? Number.POSITIVE_INFINITY)) i++
  return { rank: RANKS[i]?.name ?? 'Listener', next: RANKS[i + 1]?.name, nextXp: RANKS[i + 1]?.xp }
}

// ---------------------------------------------------------------- Streaks (docs/03 §5)

export type StreakDay = 'done' | 'frozen' | 'today' | null

export interface StreakInfo {
  days: number
  best: number
  freezes: number
  /** Monday to Sunday of the current week. */
  week: StreakDay[]
  todayDone: boolean
}

/**
 * A day counts when the player reached their daily goal. A streak freeze is earned every 7 days of streak (up to 2)
 * and is spent automatically on a missed day. Today never breaks a streak: it isn't over yet.
 */
export function computeStreak(
  days: Record<string, DayStats>,
  goalMinutes: number,
  today: string,
): StreakInfo {
  const met = (d: string) => (days[d]?.minutes ?? 0) >= goalMinutes
  const dates = Object.keys(days).sort()
  const first = dates[0] ?? today
  let streak = 0
  let best = 0
  let freezes = 0
  const frozen = new Set<string>()
  for (let d = first; d <= today; d = addDays(d, 1)) {
    if (met(d)) {
      streak++
      best = Math.max(best, streak)
      if (streak % 7 === 0) freezes = Math.min(2, freezes + 1)
    } else if (d !== today) {
      if (streak > 0 && freezes > 0) {
        freezes--
        frozen.add(d)
      } else streak = 0
    }
  }
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7 // Monday = 0
  const monday = addDays(today, -dow)
  const week: StreakDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i)
    if (met(d)) return 'done'
    if (frozen.has(d)) return 'frozen'
    if (d === today) return 'today'
    return null
  })
  return { days: streak, best, freezes, week, todayDone: met(today) }
}
