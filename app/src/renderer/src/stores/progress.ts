import {
  type DailyTask,
  EMPTY_SNAPSHOT,
  type Outcome,
  type PieceInput,
  type SessionRecord,
  type Snapshot,
  type TheoryOutcome,
} from '@shared/progress'
import { create } from 'zustand'
import { localDate } from '@/lib/dates'
import { useSettings } from './settings'

const LEGACY_KEY = 'keyline.progress'

interface ProgressState {
  snapshot: Snapshot
  loaded: boolean
  /** What the last recorded session earned, for the results screen. */
  lastOutcome?: Outcome
  load: () => Promise<void>
  record: (record: SessionRecord) => Promise<Outcome | undefined>
  markChapterKnown: (n: number) => Promise<void>
  setDailyTasks: (tasks: DailyTask[]) => Promise<void>
  /** Finishing a chapter or passing its questions. */
  recordTheory: (
    id: string,
    state: 'read' | 'passed',
    score: number | null,
  ) => Promise<TheoryOutcome | undefined>
  recordPlacement: (passed: number[]) => Promise<TheoryOutcome | undefined>
  savePreset: (name: string, drill: Record<string, unknown>) => Promise<void>
  deletePreset: (id: string) => Promise<void>
  unlockCodex: (ids: string[]) => Promise<void>
  markCodexSeen: (ids: string[]) => Promise<void>
  /** Claims the weekly challenge for the week that began on this Monday. */
  claimWeekly: (week: string, xp: number) => Promise<TheoryOutcome | undefined>
  /** Saves a piece to My music and returns its id. */
  savePiece: (piece: PieceInput) => Promise<string | undefined>
  loadPiece: (id: string) => Promise<Record<string, unknown> | null>
  deletePiece: (id: string) => Promise<void>
  backup: () => Promise<{ saved: boolean; path?: string }>
  restore: () => Promise<{ restored: boolean; error?: string }>
  reset: () => Promise<void>
}

function bridge() {
  return window.keyline?.progress
}

/**
 * The player's progress, as stored in SQLite by the main process. The renderer keeps the latest snapshot and
 * sends every change through the bridge.
 */
export const useProgress = create<ProgressState>((set) => ({
  snapshot: EMPTY_SNAPSHOT,
  loaded: false,

  load: async () => {
    const api = bridge()
    if (!api) return set({ loaded: true })
    // Progress kept in local storage before build step 6 moves into the database once, then local storage is cleared.
    let legacy: unknown
    try {
      const raw = localStorage.getItem(LEGACY_KEY)
      legacy = raw ? (JSON.parse(raw) as { state?: unknown }).state : undefined
    } catch {
      legacy = undefined
    }
    const snapshot = legacy ? await api.importLegacy(legacy, localDate()) : await api.load(localDate())
    if (legacy) {
      try {
        localStorage.removeItem(LEGACY_KEY)
      } catch {
        // Nothing to clean up if storage is unavailable.
      }
    }
    set({ snapshot, loaded: true })
  },

  record: async (record) => {
    const api = bridge()
    if (!api) return undefined
    const outcome = await api.record(record)
    set({ snapshot: outcome.snapshot, lastOutcome: outcome })
    return outcome
  },

  markChapterKnown: async (n) => {
    const api = bridge()
    if (api) set({ snapshot: await api.markChapterKnown(n, localDate()) })
  },

  setDailyTasks: async (tasks) => {
    const api = bridge()
    if (api) set({ snapshot: await api.setDailyTasks(localDate(), tasks) })
  },

  recordTheory: async (id, state, score) => {
    const api = bridge()
    if (!api) return undefined
    const outcome = await api.theory(id, state, score, localDate(), useSettings.getState().dailyBudgetMin)
    set({ snapshot: outcome.snapshot })
    return outcome
  },

  recordPlacement: async (passed) => {
    const api = bridge()
    if (!api) return undefined
    const outcome = await api.placement(passed, localDate(), useSettings.getState().dailyBudgetMin)
    set({ snapshot: outcome.snapshot })
    return outcome
  },

  savePreset: async (name, drill) => {
    const api = bridge()
    if (api) set({ snapshot: await api.savePreset(name, drill, localDate()) })
  },

  deletePreset: async (id) => {
    const api = bridge()
    if (api) set({ snapshot: await api.deletePreset(id, localDate()) })
  },

  unlockCodex: async (ids) => {
    const api = bridge()
    if (api && ids.length) set({ snapshot: await api.unlockCodex(ids, localDate()) })
  },

  claimWeekly: async (week, xp) => {
    const api = bridge()
    if (!api) return undefined
    const outcome = await api.claimWeekly(week, xp, localDate(), useSettings.getState().dailyBudgetMin)
    set({ snapshot: outcome.snapshot })
    return outcome
  },

  markCodexSeen: async (ids) => {
    const api = bridge()
    if (api && ids.length) set({ snapshot: await api.markCodexSeen(ids, localDate()) })
  },

  savePiece: async (piece) => {
    const api = bridge()
    if (!api) return undefined
    const { id, snapshot } = await api.savePiece(piece, localDate())
    set({ snapshot })
    return id
  },

  loadPiece: async (id) => (await bridge()?.loadPiece(id)) ?? null,

  deletePiece: async (id) => {
    const api = bridge()
    if (api) set({ snapshot: await api.deletePiece(id, localDate()) })
  },

  backup: async () => bridge()?.backup() ?? { saved: false },

  restore: async () => {
    const api = bridge()
    if (!api) return { restored: false }
    const result = await api.restore(localDate())
    set({ snapshot: result.snapshot })
    // The backup carries the settings that go with the progress (name, keyboard, Studio purchases): apply them.
    if (result.restored && result.settings) {
      localStorage.setItem('keyline.settings', result.settings)
      await useSettings.persist.rehydrate()
    }
    return { restored: result.restored, error: result.error }
  },

  reset: async () => {
    const api = bridge()
    if (api) set({ snapshot: await api.reset(localDate()), lastOutcome: undefined })
  },
}))
