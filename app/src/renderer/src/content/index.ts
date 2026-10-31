import { ACT_1, PROLOGUE } from './act1'
import { ACT_2 } from './act2'
import { ACT_3 } from './act3'
import { ACT_4 } from './act4'
import { ACT_5 } from './act5'
import type { Act, Mission } from './types'

/** The main campaign, in order (docs/03 §4). */
export const ACTS: Act[] = [PROLOGUE, ACT_1, ACT_2, ACT_3, ACT_4, ACT_5]

/** Acts that exist in the design but aren't written yet, shown on the course map as coming later. */
export const UPCOMING_ACTS: { id: number; title: string }[] = []

export const MISSIONS: Mission[] = ACTS.flatMap((a) => a.missions)

export function missionById(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id)
}

export function actOf(mission: Mission): Act | undefined {
  return ACTS.find((a) => a.id === mission.act)
}
