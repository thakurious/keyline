import { SWEEP_STAGES, type SweepStage, sweepStage } from '@shared/quests'
import { stageText } from '@/content/side-quests'
import type { Quest } from '@/content/types'
import type { SessionConfig, SessionItem } from '@/stores/session'
import { conceptById, keysFor, skillId } from './concepts'
import { specForSkill, splitSkill } from './review'
import { CIRCLE, type KeyId, keyName, parseKey, ringOf } from './theory/key'
import { evaluate, type ProgressView, type Tier, tierAtLeast, whatIsMissing } from './unlock'

/** Keys per sitting: twenty-four exercises in a row is a lot to ask, so a sweep is played in turns. */
const KEYS_PER_SESSION = 6

export interface QuestKey {
  key: KeyId
  /** What the chip on the course map says: the key, or the mode on the mode wheel. */
  label: string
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

function questKeys(quest: Quest, view: ProgressView): QuestKey[] {
  const { goal } = quest
  const entries =
    goal.kind === 'sweep'
      ? sweepKeys(goal.concept, goal.keys).map((key) => {
          const c = conceptById(goal.concept)
          return {
            key,
            label: key.replace('b', '♭').replace('#', '♯'),
            skill: c ? skillId(c, key) : `${goal.concept}@${key}`,
          }
        })
      : goal.skills.map(({ skill, label }) => ({ key: splitSkill(skill).key ?? 'C', label, skill }))
  return entries.map((e) => ({ ...e, tier: view.skillTier(e.skill), open: view.ringOpen(ringOf(e.key)) }))
}

export function questStatus(quest: Quest, view: ProgressView): QuestStatus {
  const keys = questKeys(quest, view)
  const stage = sweepStage(
    keys.map((k) => k.tier),
    keys.length,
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

/** The next sitting: up to six keys below the stage being worked on, one exercise each. */
export function questSession(status: QuestStatus): SessionConfig | undefined {
  const next = status.next
  const { goal } = status.quest
  if (!next) return undefined
  const keys = keysToPlay(status).slice(0, KEYS_PER_SESSION)
  if (keys.length === 0) return undefined
  const items: SessionItem[] = []
  for (const k of keys) {
    const c = conceptById(goal.kind === 'sweep' ? goal.concept : splitSkill(k.skill).concept)
    const spec = goal.kind === 'sweep' ? c?.spec(k.key) : specForSkill(k.skill)
    if (!spec) continue
    const what = goal.kind === 'sweep' ? `${c?.label} in ${keyName(parseKey(k.key))}` : k.label
    items.push({ spec, instruction: `${what}. ${stageText(goal, next)}` })
  }
  return {
    title: status.quest.title,
    subtitle: `Side quest · ${next} stage`,
    mode: 'wait',
    allowTempo: true,
    returnTo: '/course',
    kind: 'practice',
    items,
  }
}

/** A quest's guided first steps as a session, for the player who has not met the idea before. */
export function firstStepsSession(quest: Quest): SessionConfig | undefined {
  if (!quest.firstSteps?.length) return undefined
  return {
    title: quest.title,
    subtitle: 'Side quest · first steps',
    mode: 'wait',
    allowTempo: false,
    returnTo: '/course',
    kind: 'practice',
    items: quest.firstSteps.map(({ spec, instruction, mode, tempo }) => ({ spec, instruction, mode, tempo })),
  }
}
