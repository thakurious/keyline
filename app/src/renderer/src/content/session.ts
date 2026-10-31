import type { SessionConfig } from '@/stores/session'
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
