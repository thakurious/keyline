import { create } from 'zustand'
import type { Exercise } from '@/engine/exercise'
import type { PlayedExercise } from '@/engine/feedback'
import { type GeneratorSpec, generate } from '@/engine/generators'
import type { ExerciseScore } from '@/engine/grader/score'
import type { TargetResult } from '@/engine/grader/types'

export interface SessionItem {
  spec: GeneratorSpec
  /** What the teacher says before this exercise. */
  instruction?: string
  /** Overrides the session's mode for this exercise (rhythm work runs in tempo mode). */
  mode?: 'wait' | 'tempo'
  tempo?: number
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
  record: (index: number, score: ExerciseScore, results: TargetResult[]) => void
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
      exercises: config.items.map((item, i) => generate(item.spec, { range, seed: seed + i })),
      played: {},
      startedAt: Date.now(),
      recorded: false,
    })
  },
  record: (index, score, results) => {
    const exercise = get().exercises[index]
    if (!exercise) return
    const previous = get().played[index]
    set({
      played: {
        ...get().played,
        [index]: { exercise, score, results, attempts: (previous?.attempts ?? 0) + 1 },
      },
    })
  },
  restart: (range) => {
    const config = get().config
    if (config) get().start(config, range)
  },
}))
