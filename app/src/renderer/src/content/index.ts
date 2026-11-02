import { ACT_1, PROLOGUE } from './act1'
import { ACT_2 } from './act2'
import { ACT_3 } from './act3'
import { ACT_4 } from './act4'
import { ACT_5 } from './act5'
import { QUEST_LINES } from './side-quests'
import { STYLE_PATHS } from './style-paths'
import type { Act, Mission, Quest } from './types'

/** The main campaign, in order (docs/03 §4). */
export const ACTS: Act[] = [PROLOGUE, ACT_1, ACT_2, ACT_3, ACT_4, ACT_5]

export { QUEST_LINES, STYLE_PATHS }

/** Everything the campaign evaluates: the Acts, then the style paths that open after Cue IV (docs/03 §5). */
export const COURSE: Act[] = [...ACTS, ...STYLE_PATHS]

export const MISSIONS: Mission[] = COURSE.flatMap((a) => a.missions)

export function missionById(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id)
}

export function actOf(mission: Mission): Act | undefined {
  return COURSE.find((a) => a.id === mission.act)
}

/** "Prologue", "Act 3" or "Style path". */
export function actLabel(act: Act | undefined): string {
  if (!act) return ''
  if (act.path) return 'Style path'
  return act.id === 0 ? 'Prologue' : `Act ${act.id}`
}

/** Side quests sit outside `COURSE`: the campaign never evaluates them, so nothing can wait on one. */
export const QUESTS: Quest[] = QUEST_LINES.flatMap((l) => l.quests)

export function questById(id: string): Quest | undefined {
  return QUESTS.find((q) => q.id === id)
}
