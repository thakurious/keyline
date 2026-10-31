import type { DailyTask, Outcome, SessionRecord, Snapshot, TheoryOutcome } from '../shared/progress'

/** Progress storage, answered by the main process (src/main/progress). Dates are local, as YYYY-MM-DD. */
export interface ProgressBridge {
  load(today: string): Promise<Snapshot>
  record(record: SessionRecord): Promise<Outcome>
  markChapterKnown(n: number, today: string): Promise<Snapshot>
  setDailyTasks(today: string, tasks: DailyTask[]): Promise<Snapshot>
  theory(
    id: string,
    state: 'read' | 'passed',
    score: number | null,
    today: string,
    goalMinutes: number,
  ): Promise<TheoryOutcome>
  placement(passed: number[], today: string, goalMinutes: number): Promise<TheoryOutcome>
  savePreset(name: string, drill: Record<string, unknown>, today: string): Promise<Snapshot>
  deletePreset(id: string, today: string): Promise<Snapshot>
  importLegacy(legacy: unknown, today: string): Promise<Snapshot>
  backup(): Promise<{ saved: boolean; path?: string }>
  restore(today: string): Promise<{ restored: boolean; error?: string; snapshot: Snapshot }>
  reset(today: string): Promise<Snapshot>
}

/** The API the preload script exposes to the renderer as `window.keyline`. */
export interface KeylineBridge {
  platform: NodeJS.Platform | string
  versions: { electron: string; chrome: string }
  progress: ProgressBridge
}

declare global {
  interface Window {
    keyline: KeylineBridge
  }
}
