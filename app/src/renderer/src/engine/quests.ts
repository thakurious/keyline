import { SWEEP_STAGES, type SweepStage, sweepStage } from '@shared/quests'
import { SWEEP_STAGE_TEXT } from '@/content/side-quests'
import type { Quest } from '@/content/types'
import type { SessionConfig } from '@/stores/session'
import { conceptById, keysFor, skillId } from './concepts'
import { CIRCLE, type KeyId, keyName, parseKey, ringOf } from './theory/key'
import { evaluate, type ProgressView, type Tier, tierAtLeast, whatIsMissing } from './unlock'

/** Keys per sitting: twenty-four exercises in a row is a lot to ask, so a sweep is played in turns. */
const KEYS_PER_SESSION = 6

export interface QuestKey {
  key: KeyId
  skill: string
  tier: Tier | undefined
  /** False while the key's ring is still closed. */
  open: boolean
}

export interface QuestStatus {
  quest: Quest
  locked: boolean
  lockedBecause?: string
  /** The stage every key has reached. */
  stage: SweepStage | null
  /** The stage being worked on, or null when gold is done. */
  next: SweepStage | null
  keys: QuestKey[]
}

/** The keys a sweep visits, round the circle of fifths with each major followed by its relative minor. */
export function sweepKeys(concept: string, count: number): KeyId[] {
  const c = conceptById(concept)
  if (!c) return []
  const own = new Set(keysFor(c))
  const ordered = CIRCLE.flatMap((k) => [k.major, k.minor]).filter((k) => own.has(k))
  return ordered.slice(0, count)
}

export function questStatus(quest: Quest, view: ProgressView): QuestStatus {
  const c = conceptById(quest.goal.concept)
  const keys: QuestKey[] = sweepKeys(quest.goal.concept, quest.goal.keys).map((key) => {
    const skill = c ? skillId(c, key) : `${quest.goal.concept}@${key}`
    return { key, skill, tier: view.skillTier(skill), open: view.ringOpen(ringOf(key)) }
  })
  const stage = sweepStage(
    keys.map((k) => k.tier),
    quest.goal.keys,
  )
  const locked = !evaluate(quest.unlock, view)
  return {
    quest,
    locked,
    lockedBecause: locked ? whatIsMissing(quest.unlock, view) : undefined,
    stage,
    next: SWEEP_STAGES[stage ? SWEEP_STAGES.indexOf(stage) + 1 : 0] ?? null,
    keys,
  }
}

/** The keys still short of the stage being worked on, that can be played now. */
export function keysToPlay(status: QuestStatus): QuestKey[] {
  const next = status.next
  if (!next) return []
  return status.keys.filter((k) => k.open && !tierAtLeast(k.tier, next))
}

/** The next sitting of a sweep: up to six keys below the stage being worked on, one exercise each. */
export function questSession(status: QuestStatus): SessionConfig | undefined {
  const next = status.next
  const c = conceptById(status.quest.goal.concept)
  if (!next || !c) return undefined
  const keys = keysToPlay(status).slice(0, KEYS_PER_SESSION)
  if (keys.length === 0) return undefined
  return {
    title: status.quest.title,
    subtitle: `Side quest · ${next} stage`,
    mode: 'wait',
    allowTempo: true,
    returnTo: '/course',
    kind: 'practice',
    items: keys.map(({ key }) => ({
      spec: c.spec(key),
      instruction: `${c.label} in ${keyName(parseKey(key))}. ${SWEEP_STAGE_TEXT[next]}`,
    })),
  }
}
