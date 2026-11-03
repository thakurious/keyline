import type { SessionKind } from '@shared/progress'
import { create } from 'zustand'
import type { Exercise } from '@/engine/exercise'
import type { PlayedExercise } from '@/engine/feedback'
import { type GeneratorSpec, generate } from '@/engine/generators'
import type { ExerciseScore } from '@/engine/grader/score'
import type { TargetResult } from '@/engine/grader/types'
import type { Take } from '@/engine/take'
import { useSettings } from './settings'

export interface SessionItem {
  spec: GeneratorSpec
  /** What the teacher says before this exercise. */
  instruction?: string
  /** Overrides the session's mode for this exercise (rhythm work runs in tempo mode). */
  mode?: 'wait' | 'tempo'
  tempo?: number
  /** Overrides whether the octave matters (Practice lets the player choose). */
  octave?: 'exact' | 'pitchClass'
  /** Other items of the session drawn as ghost notes behind this one (a Cue's earlier passes). */
  ghostsFrom?: number[]
  /** Play the ghost notes as the player goes, so the earlier passes accompany them. */
  accompany?: boolean
  /** The mission this item checks, in a warm-up that can test out of several missions at once. */
  missionId?: string
}

/** A Cue (docs/03 §4): the passes, named for the card beside the lane. */
export interface CueInfo {
  passes: { name: string; instrument?: string }[]
  /** The tempo of the final take. */
  tempo: number
  /** Every pass is played at tempo (no wait-mode passes, no final take). */
  atTempo?: boolean
}

export interface SessionConfig {
  title: string
  /** e.g. "3.3 · Diatonic Harmony". */
  subtitle?: string
  items: SessionItem[]
  mode: 'wait' | 'tempo'
  /** Tempo mode is offered once a skill has been played cleanly; lessons decide. */
  allowTempo: boolean
  /** Where "Done" goes afterwards. */
  returnTo: string
  /** The mission this session plays, so results are recorded against it. */
  missionId?: string
  proveIt?: boolean
  /** What kind of session this is, for XP and the daily budget. */
  kind: SessionKind
  /** Number of exercises in the full mission (Prove it plays fewer), to share its XP. */
  missionItems?: number
  /** A daily task this session completes. */
  taskId?: string
  /**
   * How much the play view shows: every note (`all`), the notes for the first three steps of each exercise and
   * then only the name (`first`), or only the name (`name`). Notes are always shown once played.
   */
  hints?: 'all' | 'first' | 'name'
  /** A piece from My music, and the section this session plays, so its progress is recorded. */
  piece?: { id: string; unit: string }
  cue?: CueInfo
  /** A playing warm-up: each mission whose items all reach the two-star standard is completed (tested out). */
  testOut?: boolean
  /** A layer of the player's film: the take is kept in this slot of the reel, with no results screen. */
  film?: { reel: string; slot: string }
  /** The welcome's first tune: no results page and no progress, the take is kept and the welcome carries on. */
  hook?: boolean
  /** The Act exam (docs/03 §9.6): which Act the drill is from, and the Cue that is still to play. */
  exam?: { scope: string; cue?: string; cueTitle?: string }
}

interface SessionState {
  config?: SessionConfig
  exercises: Exercise[]
  /** The final attempt at each exercise, by index. */
  played: Record<number, PlayedExercise>
  startedAt?: number
  /** Set once the results have been saved to progress, so a re-render doesn't count them twice. */
  recorded: boolean
  markRecorded: () => void
  start: (config: SessionConfig, range: [number, number]) => void
  record: (
    index: number,
    score: ExerciseScore,
    results: TargetResult[],
    tempo: boolean,
    take?: Take,
    bpm?: number,
  ) => void
  restart: (range: [number, number]) => void
}

/** Items that take their ghosts from other items get those items' notes, as generated for this keyboard. */
export function withGhosts(items: SessionItem[], exercises: Exercise[]): Exercise[] {
  return exercises.map((exercise, i) => {
    const from = items[i]?.ghostsFrom
    if (!from?.length) return exercise
    const ghosts = from.flatMap((j) =>
      (exercises[j]?.targets ?? []).flatMap((t) =>
        t.notes.map((n) => ({ midi: n.midi, start: t.start, dur: t.dur, role: n.role })),
      ),
    )
    return { ...exercise, ghosts, accompaniment: ghosts }
  })
}

/** The practice session being played. Missions (step 5) and Practice (step 7) create these. */
export const useSession = create<SessionState>((set, get) => ({
  exercises: [],
  played: {},
  recorded: false,
  markRecorded: () => set({ recorded: true }),
  start: (config, range) => {
    const seed = Math.floor(Math.random() * 1_000_000)
    set({
      config,
      exercises: withGhosts(
        config.items,
        config.items.map((item, i) => {
          const exercise = generate(item.spec, {
            range,
            seed: seed + i,
            leftHand: useSettings.getState().leftHand,
          })
          return item.octave
            ? { ...exercise, strictness: { ...exercise.strictness, octave: item.octave } }
            : exercise
        }),
      ),
      played: {},
      startedAt: Date.now(),
      recorded: false,
    })
  },
  record: (index, score, results, tempo, take, bpm) => {
    const exercise = get().exercises[index]
    if (!exercise) return
    const previous = get().played[index]
    set({
      played: {
        ...get().played,
        [index]: { exercise, score, results, attempts: (previous?.attempts ?? 0) + 1, tempo, take, bpm },
      },
    })
  },
  restart: (range) => {
    const config = get().config
    if (config) get().start(config, range)
  },
}))
