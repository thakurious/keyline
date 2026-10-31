import type { SessionKind } from '@shared/progress'
import { create } from 'zustand'
import type { Exercise } from '@/engine/exercise'
import type { PlayedExercise } from '@/engine/feedback'
import { type GeneratorSpec, generate } from '@/engine/generators'
import type { ExerciseScore } from '@/engine/grader/score'
import type { TargetResult } from '@/engine/grader/types'
import type { Take } from '@/engine/take'

export interface SessionItem {
  spec: GeneratorSpec
  /** What the teacher says before this exercise. */
  instruction?: string
  /** Overrides the session's mode for this exercise (rhythm work runs in tempo mode). */
  mode?: 'wait' | 'tempo'
  tempo?: number
  /** Overrides whether the octave matters (Practice lets the player choose). */
  octave?: 'exact' | 'pitchClass'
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
  record: (index: number, score: ExerciseScore, results: TargetResult[], tempo: boolean, take?: Take) => void
  restart: (range: [number, number]) => void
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
      exercises: config.items.map((item, i) => {
        const exercise = generate(item.spec, { range, seed: seed + i })
        return item.octave
          ? { ...exercise, strictness: { ...exercise.strictness, octave: item.octave } }
          : exercise
      }),
      played: {},
      startedAt: Date.now(),
      recorded: false,
    })
  },
  record: (index, score, results, tempo, take) => {
    const exercise = get().exercises[index]
    if (!exercise) return
    const previous = get().played[index]
    set({
      played: {
        ...get().played,
        [index]: { exercise, score, results, attempts: (previous?.attempts ?? 0) + 1, tempo, take },
      },
    })
  },
  restart: (range) => {
    const config = get().config
    if (config) get().start(config, range)
  },
}))
