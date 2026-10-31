import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PlayedExercise } from '@/engine/feedback'
import type { Tier } from '@/engine/unlock'

export interface MissionRecord {
  stars: number
  bestAccuracy: number
  attempts: number
  lastPlayed: string
  /** Completed through "Prove it" rather than played in full. */
  testedOut?: boolean
}

export interface SkillRecord {
  attempts: number
  /** Attempts with no wrong or missed notes. */
  clean: number
  /** Distinct days with a clean attempt, as YYYY-MM-DD. */
  cleanDays: string[]
  lastPlayed: string
}

interface ProgressState {
  missions: Record<string, MissionRecord>
  skills: Record<string, SkillRecord>
  /** Crash Course chapters read or marked as already known. */
  chapters: number[]
  recordSession: (
    missionId: string | undefined,
    stars: number,
    accuracy: number,
    played: PlayedExercise[],
    proveIt?: boolean,
  ) => void
  markChapterKnown: (chapter: number) => void
  reset: () => void
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * Tiers from the evidence we keep so far (docs/03 §9.2). Gold (clean at tempo) and platinum (kept through
 * reviews) arrive with spaced review in build step 6.
 */
export function skillTier(record: SkillRecord | undefined): Tier | undefined {
  if (!record || record.clean === 0) return undefined
  return record.cleanDays.length >= 3 ? 'silver' : 'bronze'
}

/**
 * The player's progress. Kept in local storage for now; build step 6 moves it into SQLite with attempts as the
 * source of truth, behind the same ProgressView the unlock engine reads.
 */
export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      missions: {},
      skills: {},
      chapters: [],
      recordSession: (missionId, stars, accuracy, played, proveIt = false) => {
        const now = new Date().toISOString()
        const skills = { ...get().skills }
        for (const p of played) {
          for (const id of p.exercise.skills) {
            const prev = skills[id] ?? { attempts: 0, clean: 0, cleanDays: [], lastPlayed: now }
            const clean = p.score.clean && p.score.legatoBreaks === 0
            skills[id] = {
              attempts: prev.attempts + p.attempts,
              clean: prev.clean + (clean ? 1 : 0),
              cleanDays:
                clean && !prev.cleanDays.includes(today()) ? [...prev.cleanDays, today()] : prev.cleanDays,
              lastPlayed: now,
            }
          }
        }
        const missions = { ...get().missions }
        if (missionId) {
          const prev = missions[missionId]
          // "Prove it" completes a mission at two stars when it is passed at that standard, and changes nothing otherwise.
          const earned = proveIt ? (stars >= 2 ? 2 : 0) : stars
          missions[missionId] = {
            stars: Math.max(prev?.stars ?? 0, earned),
            bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
            attempts: (prev?.attempts ?? 0) + 1,
            lastPlayed: now,
            testedOut: prev?.testedOut || (proveIt && earned > 0),
          }
        }
        set({ skills, missions })
      },
      markChapterKnown: (chapter) => {
        if (!get().chapters.includes(chapter)) set({ chapters: [...get().chapters, chapter] })
      },
      reset: () => set({ missions: {}, skills: {}, chapters: [] }),
    }),
    { name: 'keyline.progress', version: 1 },
  ),
)
