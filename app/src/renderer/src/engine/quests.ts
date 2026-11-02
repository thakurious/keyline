import { SWEEP_STAGES, type SweepStage, sweepStage, trialStage } from '@shared/quests'
import { stageText } from '@/content/side-quests'
import type { Quest, QuestGoal } from '@/content/types'
import type { SessionConfig, SessionItem } from '@/stores/session'
import { conceptById, keysFor, skillId } from './concepts'
import { skillLabel, specForSkill, splitSkill } from './review'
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
  if (goal.kind === 'trial') {
    // A rung is a tempo: cleared (shown as gold, the tier of playing in time) once the best clean tempo reaches it.
    const best = view.skillTempo?.(goal.skill) ?? 0
    const key = splitSkill(goal.skill).key ?? 'C'
    return goal.rungs.map((bpm) => ({
      key,
      label: `${bpm} BPM`,
      skill: goal.skill,
      tier: best >= bpm ? 'gold' : undefined,
      open: view.ringOpen(ringOf(key)),
    }))
  }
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
  const { goal } = quest
  const stage =
    goal.kind === 'trial'
      ? trialStage(view.skillTempo?.(goal.skill), goal.rungs)
      : sweepStage(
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
  // On a trial every rung not yet cleared is still to come, whatever the stage.
  if (status.quest.goal.kind === 'trial') return status.keys.filter((k) => k.open && !k.tier)
  return status.keys.filter((k) => k.open && !tierAtLeast(k.tier, next))
}

/** The next sitting: up to six keys below the stage being worked on, one exercise each. */
export function questSession(status: QuestStatus): SessionConfig | undefined {
  const next = status.next
  const { goal } = status.quest
  if (!next) return undefined
  if (goal.kind === 'trial') return trialSession(status, goal)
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

/** The next rung of a trial: two goes at the skill at that tempo, each a chance to be clean and on the beat. */
function trialSession(
  status: QuestStatus,
  goal: Extract<QuestGoal, { kind: 'trial' }>,
): SessionConfig | undefined {
  const rung = keysToPlay(status)[0]
  const spec = specForSkill(goal.skill)
  if (!rung || !spec) return undefined
  const bpm = goal.rungs[status.keys.indexOf(rung)] ?? 72
  const item = {
    spec,
    instruction: `${skillLabel(goal.skill)} at ${bpm} BPM. Wait for the count-in, then play it clean and on the beat. A wrong note, or a note off the beat, sends the rung round again.`,
    mode: 'tempo' as const,
    tempo: bpm,
  }
  return {
    title: status.quest.title,
    subtitle: `Side quest · ${bpm} BPM`,
    mode: 'tempo',
    allowTempo: true,
    returnTo: '/course',
    kind: 'practice',
    items: [item, item],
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
