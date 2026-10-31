import type { Act, Mission } from '@/content/types'
import { evaluate, type ProgressView, type Rule, whatIsMissing } from './unlock'

export type MissionState = 'mastered' | 'complete' | 'current' | 'available' | 'locked' | 'hardware'

export interface MissionStatus {
  mission: Mission
  state: MissionState
  stars: number
  /** Why it is locked, in words. */
  lockedBecause?: string
  /** True when the only thing missing is a Crash Course chapter. */
  needsChapter?: number
}

/**
 * The unlock rule a mission actually uses (docs/03 §9.4):
 * - setup missions: always open;
 * - the first mission of Act I: the keyboard has been measured;
 * - a Cue: every other mission of its Act at 1★;
 * - the first mission of a later Act: the previous Act's Cue at 1★;
 * - any other mission: the previous mission at 1★;
 * plus the mission's chapter and keyboard size.
 */
export function unlockRule(mission: Mission, acts: Act[]): Rule {
  if (mission.unlock) return mission.unlock
  if (mission.kind === 'setup') return { all: [] }
  const act = acts.find((a) => a.id === mission.act)
  const list = act?.missions.filter((m) => m.kind !== 'setup') ?? []
  const index = list.indexOf(mission)
  const parts: Rule[] = []

  if (mission.kind === 'cue') {
    for (const m of list) if (m !== mission) parts.push({ mission: m.id })
  } else if (index > 0) {
    parts.push({ mission: (list[index - 1] as Mission).id })
  } else {
    const previousAct = acts.filter((a) => a.id < mission.act).at(-1)
    const previousCue = previousAct?.missions.find((m) => m.kind === 'cue')
    parts.push(previousCue ? { mission: previousCue.id } : { setup: 'calibrated' })
  }
  if (mission.reads) parts.push({ chapter: mission.reads })
  if (mission.minKeys) parts.push({ minKeys: mission.minKeys })
  return { all: parts }
}

/** Key ring n (2–4) opens when the Cue of Act n−1 is passed (docs/03 §3). */
export function ringOpenFrom(acts: Act[], missionStars: (id: string) => number) {
  return (ring: number): boolean => {
    if (ring <= 1) return true
    const cue = acts.find((a) => a.id === ring - 1)?.missions.find((m) => m.kind === 'cue')
    return cue ? missionStars(cue.id) >= 1 : false
  }
}

/** Every mission's state. The first open, unfinished main mission is "current". */
export function campaignStatus(acts: Act[], view: ProgressView): MissionStatus[] {
  const out: MissionStatus[] = []
  let currentFound = false
  for (const act of acts) {
    for (const mission of act.missions) {
      const stars =
        mission.kind === 'setup'
          ? (mission.setup?.done === 'calibrated' ? view.calibrated : view.timingChecked)
            ? 3
            : 0
          : view.missionStars(mission.id)
      const rule = unlockRule(mission, acts)
      const open = evaluate(rule, view)
      let state: MissionState
      if (stars >= 3) state = 'mastered'
      else if (stars >= 1) state = 'complete'
      else if (!open)
        state = mission.minKeys && !evaluate({ minKeys: mission.minKeys }, view) ? 'hardware' : 'locked'
      else if (!currentFound && !mission.optional) {
        state = 'current'
        currentFound = true
      } else state = 'available'

      // A mission blocked only by its chapter can be opened with "I already know this".
      const withoutChapter: Rule = 'all' in rule ? { all: rule.all.filter((r) => !('chapter' in r)) } : rule
      const needsChapter =
        state === 'locked' && mission.reads && evaluate(withoutChapter, view) ? mission.reads : undefined

      out.push({
        mission,
        state,
        stars,
        lockedBecause: state === 'locked' || state === 'hardware' ? whatIsMissing(rule, view) : undefined,
        needsChapter,
      })
    }
  }
  return out
}
