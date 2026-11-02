import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_DRILL, type DrillConfig } from '@/engine/practice'
import { useSettings } from './settings'

interface PracticeStore {
  /** The drill being built on the Practice page, remembered between visits. */
  draft: DrillConfig
  update: (patch: Partial<DrillConfig>) => void
  replace: (drill: DrillConfig) => void
}

/** A saved preset or an older draft may lack newer settings; the defaults fill them in. */
export function completeDrill(drill: Partial<DrillConfig> | Record<string, unknown>): DrillConfig {
  return { ...DEFAULT_DRILL, ...(drill as Partial<DrillConfig>) }
}

export const usePractice = create<PracticeStore>()(
  persist(
    (set) => ({
      draft: { ...DEFAULT_DRILL, hand: useSettings.getState().leftHand ? 'left' : 'right' },
      update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
      replace: (drill) => set({ draft: completeDrill(drill) }),
    }),
    {
      name: 'keyline.practice',
      version: 1,
      merge: (persisted, current) => ({
        ...current,
        draft: completeDrill((persisted as Partial<PracticeStore> | undefined)?.draft ?? {}),
      }),
    },
  ),
)
