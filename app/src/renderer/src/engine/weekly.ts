import type { Snapshot } from '@shared/progress'
import { addDays, tierRank } from '@shared/rules'
import { conceptById, keysFor, skillId } from './concepts'
import { type KeyId, ringOf } from './theory/key'

/**
 * The weekly challenge (docs/03 §9.10): one concept, across one ring of keys or the whole circle, played clean in
 * every key during the week. The week starts on Monday and is named by that date.
 */
export interface WeeklyChallenge {
  /** The Monday the week began, YYYY-MM-DD. */
  week: string
  concept: string
  label: string
  /** The ring it covers, or null for the whole circle. */
  ring: number | null
  keys: KeyId[]
  xp: number
}

/** The concepts a week can ask for: the core set of the course, in the order they come round. */
export const WEEKLY_CONCEPTS = [
  'scale.major',
  'scale.naturalMinor',
  'diatonic.triads',
  'progression.I-V-vi-IV',
  'triad.major',
  'progression.i-♭VI-♭III-♭VII',
]

/** XP for finishing a challenge: more for the whole circle than for one ring. */
export const WEEKLY_XP = { ring: 100, circle: 200 }

/** The Monday on or before a local date (YYYY-MM-DD). */
export function mondayOf(date: string): string {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay()
  return addDays(date, -((day + 6) % 7))
}

/** The seven dates of the week that began on this Monday. */
export function weekDays(week: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(week, i))
}

/**
 * This week's challenge, the same for any given week and set of open rings and known concepts. It rotates through the
 * concepts the player has begun and through the open rings, ending a cycle with the whole circle once ring 4 is open.
 * Undefined until the player has played any of them.
 */
export function weeklyChallenge(
  week: string,
  snapshot: Snapshot,
  openRings: number,
): WeeklyChallenge | undefined {
  const known = WEEKLY_CONCEPTS.flatMap((id) => {
    const concept = conceptById(id)
    if (!concept) return []
    const played = keysFor(concept).some((k) => tierRank(snapshot.skills[skillId(concept, k)]?.tier) >= 1)
    return played ? [concept] : []
  })
  if (!known.length) return undefined
  // Week number counts from a fixed Monday, so it never repeats across years.
  const n = Math.floor(
    (Date.parse(`${week}T12:00:00Z`) - Date.parse('2024-01-01T12:00:00Z')) / (7 * 86_400_000),
  )
  const concept = known[n % known.length]
  if (!concept) return undefined
  const scopes: (number | null)[] = [
    ...Array.from({ length: Math.max(1, Math.min(4, openRings)) }, (_, i) => i + 1),
    ...(openRings >= 4 ? [null] : []),
  ]
  // `null` is the whole circle, so the list is indexed rather than defaulted with `??`.
  const ring = scopes[Math.floor(n / known.length) % scopes.length] as number | null
  const keys = keysFor(concept).filter((k) => ring === null || ringOf(k) === ring)
  // A ring with none of this concept's keys (the minor scale has three keys in each) falls to the first ring.
  const chosen = keys.length ? keys : keysFor(concept).filter((k) => ringOf(k) === 1)
  return {
    week,
    concept: concept.id,
    label: concept.label,
    ring: keys.length ? ring : 1,
    keys: chosen,
    xp: ring === null ? WEEKLY_XP.circle : WEEKLY_XP.ring,
  }
}

/** Which keys of the challenge have been played clean this week. */
export function weeklyProgress(snapshot: Snapshot, challenge: WeeklyChallenge) {
  const concept = conceptById(challenge.concept)
  const days = new Set(weekDays(challenge.week))
  const done = challenge.keys.filter((k) => {
    const skill = concept ? snapshot.skills[skillId(concept, k)] : undefined
    return skill?.cleanDays.some((d) => days.has(d)) ?? false
  })
  return {
    done,
    remaining: challenge.keys.filter((k) => !done.includes(k)),
    complete: done.length === challenge.keys.length,
    claimed: Boolean(snapshot.counters[`weekly:${challenge.week}`]),
  }
}
