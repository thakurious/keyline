import type {
  DailyTask,
  FilmProject,
  FilmProjectInput,
  FilmTake,
  FilmTakeInput,
  Outcome,
  PieceInput,
  SessionRecord,
  Snapshot,
  TheoryOutcome,
} from '../shared/progress'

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
  unlockCodex(ids: string[], today: string): Promise<Snapshot>
  /** Pays out the weekly challenge for the week that began on this Monday, once. */
  claimWeekly(week: string, xp: number, today: string, goalMinutes: number): Promise<TheoryOutcome>
  markCodexSeen(ids: string[], today: string): Promise<Snapshot>
  savePiece(piece: PieceInput, today: string): Promise<{ id: string; snapshot: Snapshot }>
  /** A piece's full data, or null if it has been deleted. */
  loadPiece(id: string): Promise<Record<string, unknown> | null>
  deletePiece(id: string, today: string): Promise<Snapshot>
  importLegacy(legacy: unknown, today: string): Promise<Snapshot>
  backup(): Promise<{ saved: boolean; path?: string }>
  /** `settings` is the interface's settings from the backup, for the renderer to apply. */
  restore(
    today: string,
  ): Promise<{ restored: boolean; error?: string; snapshot: Snapshot; settings?: string }>
  reset(today: string): Promise<Snapshot>
}

/** About the installed app, and showing its folders. */
export interface AppBridge {
  info(): Promise<{ version: string; dataPath: string; logPath: string }>
  show(what: 'data' | 'log' | 'licences'): Promise<void>
}

/** The interface's settings, kept in the database too. */
export interface SettingsBridge {
  load(): Promise<string | null>
  save(json: string): Promise<void>
}

/** The player's film: the takes kept for each reel. */
export interface FilmBridge {
  takes(): Promise<FilmTake[]>
  /** Keeps a take and returns all of them. */
  save(take: FilmTakeInput): Promise<FilmTake[]>
  projects(): Promise<FilmProject[]>
  createProject(input: FilmProjectInput): Promise<{ project: FilmProject; projects: FilmProject[] }>
  /** Removes a film and its takes; returns what is left. */
  deleteProject(id: string): Promise<{ projects: FilmProject[]; takes: FilmTake[] }>
}

/** Files the player saves, through the system's dialogs in the main process. */
export interface FilesBridge {
  saveMidi(bytes: Uint8Array, name: string): Promise<{ saved: boolean; path?: string }>
  saveAudio(bytes: Uint8Array, name: string): Promise<{ saved: boolean; path?: string }>
}

/** The API the preload script exposes to the renderer as `window.keyline`. */
export interface KeylineBridge {
  platform: NodeJS.Platform | string
  versions: { electron: string; chrome: string }
  progress: ProgressBridge
  files: FilesBridge
  film: FilmBridge
  settings: SettingsBridge
  app: AppBridge
}

declare global {
  interface Window {
    keyline: KeylineBridge
  }
}
