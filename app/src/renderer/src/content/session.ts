import type { SessionKind } from '@shared/progress'
import { skillLabel, specForSkill } from '@/engine/review'
import type { SessionConfig, SessionItem } from '@/stores/session'
import { ACT_1 } from './act1'
import { actOf } from './index'
import type { Act, Mission } from './types'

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
  if (mission.kind === 'cue' && !options.proveIt) return cueSession(mission)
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
      // Prove it plays a subset, so earlier passes it refers to may not be there.
      ghostsFrom: options.proveIt ? undefined : item.ghostsFrom,
    })),
  }
}

/**
 * A Cue as a session (docs/03 §8): the passes in wait mode, each with the passes before it drawn as ghosts and
 * playing back underneath, then one final take of the last pass at tempo over everything else.
 */
export function cueSession(mission: Mission): SessionConfig {
  const act = actOf(mission)
  const tempo = mission.tempo ?? 72
  const atTempo = Boolean(mission.cueAtTempo)
  const passes: SessionItem[] = mission.items.map((item, i) => ({
    spec: item.spec,
    instruction: item.instruction,
    ghostsFrom: Array.from({ length: i }, (_, j) => j),
    accompany: true,
    ...(atTempo ? { mode: 'tempo' as const, tempo } : {}),
  }))
  const last = atTempo ? undefined : mission.items.at(-1)
  const lastName = last?.pass?.name.toLowerCase() ?? 'last pass'
  const final: SessionItem[] = last
    ? [
        {
          spec: last.spec,
          instruction: `The final take. Everything you have recorded plays back at ${tempo} BPM, and you play the ${lastName} over it once, in time. Listen to the count-in and come in on the first beat. Don’t chase a note you missed; keep going, the way you would if the orchestra were really playing.`,
          mode: 'tempo',
          tempo,
          ghostsFrom: mission.items.slice(0, -1).map((_, j) => j),
          accompany: true,
        },
      ]
    : []
  return {
    title: mission.title,
    subtitle: `${mission.id} · ${act?.title ?? ''} · Cue`,
    missionId: mission.id,
    kind: 'cue',
    missionItems: mission.items.length,
    mode: 'wait',
    allowTempo: false,
    returnTo: `/mission/${mission.id}`,
    items: [...passes, ...final],
    cue: {
      tempo,
      passes: [
        ...mission.items.map((item, i) => ({
          name: item.pass?.name ?? `Pass ${i + 1}`,
          instrument: item.pass?.instrument,
        })),
        ...(atTempo ? [] : [{ name: 'Final take', instrument: `Everything at ${tempo} BPM` }]),
      ],
      atTempo,
    },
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

/**
 * The mixed drill of an Act (docs/03 §9.6): the final check of each of its main missions, one after another. Every
 * mission whose check reaches the two-star standard is completed as tested out, the way "Prove it" completes one
 * mission, so someone who already plays can clear an Act without the lessons. The Cue is still to play, and is
 * what opens the next Act; the results offer it straight away.
 */
export function examSession(act: Act, options: { title?: string; subtitle?: string } = {}): SessionConfig {
  const missions = act.missions.filter((m) => m.kind !== 'cue' && m.kind !== 'setup' && !m.optional)
  const cue = act.missions.find((m) => m.kind === 'cue')
  const items: SessionItem[] = missions.flatMap((m) => {
    const index = (m.check ?? [m.items.length - 1]).at(-1) ?? m.items.length - 1
    const item = m.items[index]
    if (!item) return []
    return [
      {
        spec: item.spec,
        instruction: `From mission ${m.id}, ${m.title}. ${item.instruction}`,
        mode: item.mode,
        tempo: item.tempo,
        missionId: m.id,
      },
    ]
  })
  return {
    title: options.title ?? `Act ${act.id} exam`,
    subtitle: options.subtitle ?? `Act ${act.id} · ${act.title} · test out what you already know`,
    items,
    mode: 'wait',
    allowTempo: false,
    returnTo: '/course',
    kind: 'practice',
    testOut: true,
    exam: { scope: act.id === 0 ? 'the Prologue' : `Act ${act.id}`, cue: cue?.id, cueTitle: cue?.title },
  }
}

/**
 * The playing warm-up offered at the start to players who can already play a little: Act I's mixed drill.
 */
export function warmUpSession(): SessionConfig {
  return examSession(ACT_1, { title: 'Playing warm-up', subtitle: 'Act I · test out what you already know' })
}
