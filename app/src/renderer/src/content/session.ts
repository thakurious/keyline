import type { SessionKind } from '@shared/progress'
import { skillLabel, specForSkill } from '@/engine/review'
import type { SessionConfig, SessionItem } from '@/stores/session'
import { actOf } from './index'
import type { Mission } from './types'

/**
 * A mission as a playable session. "Prove it" plays only the mission's check items and asks for the 2★ standard.
 */
export function missionSession(
  mission: Mission,
  options: { proveIt?: boolean; tempoUnlocked?: boolean } = {},
): SessionConfig {
  const act = actOf(mission)
  const check = mission.check ?? [mission.items.length - 2, mission.items.length - 1].filter((i) => i >= 0)
  const items = options.proveIt
    ? check.map((i) => mission.items[i]).filter((i) => i !== undefined)
    : mission.items
  return {
    title: options.proveIt ? `Prove it: ${mission.title}` : mission.title,
    subtitle: `${mission.id} · ${act?.title ?? ''}`,
    missionId: mission.id,
    proveIt: options.proveIt,
    kind: mission.kind,
    missionItems: mission.items.length,
    mode: 'wait',
    allowTempo: Boolean(mission.allowTempo || options.tempoUnlocked),
    returnTo: `/mission/${mission.id}`,
    items: items.map((item) => ({
      spec: item.spec,
      instruction: item.instruction,
      mode: item.mode,
      tempo: item.tempo,
    })),
  }
}

/**
 * A session built from skills: a review, a daily task or a drill. Each skill gets `each` exercises with fresh seeds.
 */
export function skillSession(options: {
  title: string
  subtitle: string
  skills: string[]
  kind: SessionKind
  each?: number
  taskId?: string
  returnTo: string
}): SessionConfig {
  const items: SessionItem[] = options.skills.flatMap((id) => {
    const spec = specForSkill(id)
    if (!spec) return []
    return Array.from({ length: options.each ?? 1 }, () => ({
      spec,
      instruction: `${skillLabel(id)}. Take it at your own pace; getting it right is what counts.`,
    }))
  })
  return {
    title: options.title,
    subtitle: options.subtitle,
    items,
    mode: 'wait',
    allowTempo: true,
    returnTo: options.returnTo,
    kind: options.kind,
    taskId: options.taskId,
  }
}
