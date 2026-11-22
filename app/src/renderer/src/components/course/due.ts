import { specForSkill } from '@/engine/review'

const DAY = 86_400_000

/** Whole calendar days from `now` to `iso`, by the player's own midnight: 0 is later today, 1 is tomorrow. */
export function calendarDaysUntil(iso: string, now = new Date()): number {
  const due = new Date(iso)
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  return Math.round((start(due) - start(now)) / DAY)
}

/** When a skill comes back, counted in calendar days so Today and Review always agree ("later today", "tomorrow"). */
export function whenDue(iso: string, now = new Date()): string {
  const days = calendarDaysUntil(iso, now)
  if (days <= 0) return 'later today'
  if (days === 1) return 'tomorrow'
  if (days < 14) return `in ${days} days`
  return `in ${Math.round(days / 7)} weeks`
}

/** How many skills are not due yet but come due before midnight, so "nothing due" can say "5 later today". */
export function dueLaterToday(
  skills: Record<string, { due?: string } | undefined>,
  now = new Date(),
): number {
  return Object.entries(skills).filter(([id, s]) => {
    if (!s?.due || Date.parse(s.due) <= now.getTime()) return false
    return calendarDaysUntil(s.due, now) === 0 && Boolean(specForSkill(id))
  }).length
}
