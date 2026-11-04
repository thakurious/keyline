import { ACHIEVEMENTS, coreSkills } from '@shared/achievements'
import type { Snapshot } from '@shared/progress'
import { tierRank } from '@shared/rules'
import { nextKeyToClaim } from '@shared/territory'
import { INSTRUMENTS } from '@/audio/instruments'
import { creditBalance, isOwned, MICS, ROOMS, type StudioState } from '@/audio/studio'
import { UNLOCKS, unlockStatus } from '@/audio/unlocks'
import { actOf } from '@/content'
import { SKINS } from '@/content/skins'
import type { MissionStatus } from './campaign'
import { NODE_BY_ID, treeState } from './skilltree'
import { skinStatus } from './skins'
import { keyName, parseKey } from './theory/key'

/** Something worth working towards, and how close it is. */
export interface Goal {
  id: string
  kind: 'mission' | 'instrument' | 'achievement' | 'key' | 'studio' | 'skin' | 'crown'
  title: string
  /** The sentence that says what to do. */
  how: string
  /** How far, out of how much. */
  progress: [number, number]
  /** Done and waiting only to be collected or used. */
  ready?: boolean
  /** Where to go to work on it. */
  to: { to: string; params?: Record<string, string>; search?: Record<string, string> }
}

export interface NextUpInput {
  snapshot: Snapshot
  campaign: MissionStatus[]
  goalMinutes: number
  today: string
  studio: StudioState
  /** Whether the ring of keys a key belongs to is open. */
  keyOpen?: (key: string) => boolean
  /** Goals from sources added later (skins, crowns), already built by their own modules. */
  extra?: Goal[]
}

const SLOT_WORD = {
  lane: 'lane',
  keys: 'keys',
  stage: 'stage',
  accent: 'accent',
  effects: 'effect',
  title: 'title',
} as const

/** Looks that are close: the ones with some progress, nearest first. */
export function skinGoals(snapshot: Snapshot, limit = 3): Goal[] {
  const out: Goal[] = []
  for (const skin of SKINS) {
    const status = skinStatus(skin, snapshot)
    if (status.owned || !status.progress || status.progress[0] <= 0) continue
    out.push({
      id: `skin:${skin.id}`,
      kind: 'skin',
      title: `${skin.name} ${SLOT_WORD[skin.slot]}`,
      how: status.how,
      progress: status.progress,
      to: { to: '/wardrobe' },
    })
  }
  return out.sort((a, b) => ratio(b) - ratio(a)).slice(0, limit)
}

/** Skills closest to a crown: most of their keys already at silver. */
export function crownGoals(snapshot: Snapshot, limit = 2): Goal[] {
  const out: Goal[] = []
  for (const [id, s] of treeState(snapshot)) {
    const node = NODE_BY_ID.get(id)
    if (!node || s.crown || s.keys < 2 || s.counts.silver / s.keys < 0.5) continue
    out.push({
      id: `crown:${id}`,
      kind: 'crown',
      title: `Crown the ${node.label.toLowerCase()}`,
      how: 'Take every key to silver. A crown opens new looks in the Wardrobe.',
      progress: [s.counts.silver, s.keys],
      to: { to: '/skills' },
    })
  }
  return out.sort((a, b) => ratio(b) - ratio(a)).slice(0, limit)
}

export const ratio = (g: Goal) => (g.progress[1] > 0 ? Math.min(1, g.progress[0] / g.progress[1]) : 0)

/** The next mission, as how far through its Act the player is. */
function missionGoal(campaign: MissionStatus[]): Goal | undefined {
  const next = campaign.find((s) => s.state === 'current') ?? campaign.find((s) => s.needsChapter)
  if (!next) return undefined
  const act = actOf(next.mission)
  const inAct = campaign.filter((s) => s.mission.act === next.mission.act && !s.mission.optional)
  const done = inAct.filter((s) => s.stars >= 1).length
  return {
    id: `mission:${next.mission.id}`,
    kind: 'mission',
    title: next.mission.title,
    how: next.needsChapter
      ? `Read Crash Course chapter ${next.needsChapter}, then play ${next.mission.id}.`
      : `Play ${next.mission.id}${act ? `, in ${act.title}` : ''}.`,
    progress: [done, Math.max(inAct.length, 1)],
    to: next.needsChapter
      ? { to: '/theory/$chapterId', params: { chapterId: `cc.${next.needsChapter}` } }
      : { to: '/mission/$missionId', params: { missionId: next.mission.id } },
  }
}

/** Instruments still to earn: by level or skills they have real progress; by a mission, how near that mission is. */
function instrumentGoals(snapshot: Snapshot, campaign: MissionStatus[]): Goal[] {
  const state = new Map(campaign.map((s) => [s.mission.id, s.state]))
  const out: Goal[] = []
  for (const inst of INSTRUMENTS) {
    const rule = UNLOCKS[inst.id]
    if (!rule) continue
    const status = unlockStatus(inst.id, snapshot)
    if (status.unlocked) continue
    let progress: [number, number] | undefined = status.progress
    if (!progress && rule.kind === 'mission') {
      const s = state.get(rule.mission)
      progress = s === 'current' ? [1, 2] : s === 'available' ? [1, 3] : undefined
    }
    if (!progress) continue
    out.push({
      id: `instrument:${inst.id}`,
      kind: 'instrument',
      title: inst.label,
      how: status.how,
      progress,
      to: { to: '/orchestra' },
    })
  }
  return out
}

function achievementGoals(snapshot: Snapshot, goalMinutes: number, today: string): Goal[] {
  const out: Goal[] = []
  for (const a of ACHIEVEMENTS) {
    if (snapshot.achievements[a.id]) continue
    const [value, target] = a.progress({ snapshot, goalMinutes, today })
    if (value <= 0 || value >= target) continue
    out.push({
      id: `achievement:${a.id}`,
      kind: 'achievement',
      title: a.title,
      how: a.description,
      progress: [value, target],
      to: { to: '/achievements' },
    })
  }
  return out
}

/** The key closest to being claimed: how many of its three core skills are at silver or better, in half steps. */
function keyGoal(snapshot: Snapshot, keyOpen?: (key: string) => boolean): Goal | undefined {
  const key = nextKeyToClaim(snapshot.skills, keyOpen)
  if (!key) return undefined
  const got = coreSkills(key).reduce(
    (n, c) => n + Math.min(2, tierRank(snapshot.skills[`${c.concept}@${key}`]?.tier)),
    0,
  )
  return {
    id: `key:${key}`,
    kind: 'key',
    title: `Claim ${keyName(parseKey(key))}`,
    how: 'Silver on its scale, its chords and its loop claims the key on the Key Map.',
    progress: [got, 6],
    to: { to: '/course', search: { tab: 'keys' } },
  }
}

/** The nearest Studio upgrade: affordable now, or the cheapest still out of reach. */
function studioGoal(snapshot: Snapshot, studio: StudioState): Goal | undefined {
  const balance = creditBalance(snapshot, studio)
  const options = [
    ...ROOMS.filter((r) => !isOwned(studio, 'room', r.id)).map((r) => ({ label: r.label, cost: r.cost })),
    ...MICS.filter((m) => !isOwned(studio, 'mic', m.id)).map((m) => ({ label: m.label, cost: m.cost })),
  ].sort((a, b) => a.cost - b.cost)
  const next = options[0]
  if (!next) return undefined
  const ready = balance >= next.cost
  return {
    id: `studio:${next.label}`,
    kind: 'studio',
    title: next.label,
    how: ready
      ? `You have the credit: get the ${next.label.toLowerCase()} for the Studio.`
      : `Needs ${next.cost - balance} more Studio credit (two for each star on a Cue).`,
    progress: [Math.min(balance, next.cost), next.cost],
    ready,
    to: { to: '/orchestra' },
  }
}

const KIND_BONUS: Record<Goal['kind'], number> = {
  skin: 0.1,
  crown: 0.1,
  instrument: 0.06,
  studio: 0.04,
  key: 0.04,
  achievement: 0,
  mission: 0,
}

/**
 * Every goal in reach, nearest first: ready ones, then by how far along they are, with a small lift for the kinds that feel
 * best to earn. The next mission is always among them, so there is always something to do.
 */
export function nextUp(input: NextUpInput): Goal[] {
  const goals: Goal[] = []
  const mission = missionGoal(input.campaign)
  if (mission) goals.push(mission)
  goals.push(...instrumentGoals(input.snapshot, input.campaign))
  goals.push(...achievementGoals(input.snapshot, input.goalMinutes, input.today))
  const key = keyGoal(input.snapshot, input.keyOpen)
  if (key) goals.push(key)
  const studio = studioGoal(input.snapshot, input.studio)
  if (studio) goals.push(studio)
  goals.push(...(input.extra ?? []))
  // The next mission is the main path: it ranks above anything less than half done, and rises a little as the Act fills.
  const score = (g: Goal) =>
    g.ready ? 2 : g.kind === 'mission' ? 0.5 + 0.3 * ratio(g) : ratio(g) + KIND_BONUS[g.kind]
  return goals.sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id))
}
