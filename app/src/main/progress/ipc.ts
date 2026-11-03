import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { app, BrowserWindow, dialog, ipcMain } from 'electron'
import type {
  DailyTask,
  FilmProjectInput,
  FilmTakeInput,
  PieceInput,
  SessionRecord,
} from '../../shared/progress'
import { ProgressStore } from './store'

const DATE = /^\d{4}-\d{2}-\d{2}$/

function date(value: unknown): string {
  if (typeof value !== 'string' || !DATE.test(value)) throw new Error('Expected a date as YYYY-MM-DD')
  return value
}

function idList(value: unknown): string[] {
  if (!Array.isArray(value) || !value.every((v) => typeof v === 'string' && /^[\w-]{1,64}$/.test(v)))
    throw new Error('Expected a list of ids')
  return value as string[]
}

/** Opens the progress database in the user's data folder and answers the renderer's progress requests. */
export function registerProgress(): ProgressStore {
  const store = new ProgressStore(join(app.getPath('userData'), 'keyline.db'))

  ipcMain.handle('progress:load', (_e, today: unknown) => store.snapshot(date(today)))

  ipcMain.handle('progress:record', (_e, record: SessionRecord) => {
    if (!record || !Array.isArray(record.exercises)) throw new Error('Not a session record')
    date(record.date)
    return store.recordSession(record)
  })

  // The interface keeps its settings in the browser's storage; a copy lives here so a backup carries it and a lost
  // profile can be recovered.
  ipcMain.handle('settings:load', () => store.settingsJson())
  ipcMain.handle('settings:save', (_e, json: unknown) => {
    if (typeof json !== 'string' || json.length > 200_000) throw new Error('Not settings')
    JSON.parse(json)
    store.saveSettings(json)
  })

  ipcMain.handle('film:takes', () => store.takes())

  ipcMain.handle('film:projects', () => store.projects())

  ipcMain.handle('film:createProject', (_e, input: FilmProjectInput) => {
    if (!input || typeof input.title !== 'string' || typeof input.params !== 'object' || !input.params)
      throw new Error('Not a film')
    const project = store.createProject(input)
    return { project, projects: store.projects() }
  })

  ipcMain.handle('film:deleteProject', (_e, id: unknown) => {
    if (typeof id !== 'string' || !/^f[\w]{1,30}$/.test(id)) throw new Error('Expected a film id')
    store.deleteProject(id)
    return { projects: store.projects(), takes: store.takes() }
  })

  ipcMain.handle('film:save', (_e, take: FilmTakeInput) => {
    if (
      !take ||
      !/^[\w:-]{1,32}$/.test(String(take.reel)) ||
      !/^[\w:-]{1,40}$/.test(String(take.slot)) ||
      !Array.isArray(take.notes) ||
      take.notes.length > 5000 ||
      !take.notes.every((n) => [n.midi, n.start, n.dur, n.velocity].every((v) => Number.isFinite(v))) ||
      !Number.isFinite(take.tempo) ||
      !Number.isFinite(take.score)
    )
      throw new Error('Not a film take')
    store.saveTake(take)
    return store.takes()
  })

  ipcMain.handle('progress:chapter', (_e, n: unknown, today: unknown) => {
    if (typeof n !== 'number' || !Number.isInteger(n)) throw new Error('Expected a chapter number')
    store.markChapterKnown(n)
    return store.snapshot(date(today))
  })

  ipcMain.handle('progress:dailyTasks', (_e, today: unknown, tasks: DailyTask[]) => {
    if (!Array.isArray(tasks)) throw new Error('Expected a list of tasks')
    store.setDailyTasks(date(today), tasks)
    return store.snapshot(date(today))
  })

  ipcMain.handle(
    'progress:theory',
    (_e, id: unknown, state: unknown, score: unknown, today: unknown, goal: unknown) => {
      if (typeof id !== 'string' || !/^(cc|dt)\.[\w.-]+$/.test(id)) throw new Error('Expected a chapter id')
      if (state !== 'read' && state !== 'passed') throw new Error('Expected read or passed')
      return store.recordTheory(
        id,
        state,
        typeof score === 'number' ? score : null,
        date(today),
        typeof goal === 'number' ? goal : 30,
      )
    },
  )

  ipcMain.handle('progress:placement', (_e, passed: unknown, today: unknown, goal: unknown) => {
    if (!Array.isArray(passed) || !passed.every((n) => Number.isInteger(n) && n >= 1 && n <= 12))
      throw new Error('Expected chapter numbers')
    return store.recordPlacement(passed as number[], date(today), typeof goal === 'number' ? goal : 30)
  })

  ipcMain.handle('progress:savePreset', (_e, name: unknown, drill: unknown, today: unknown) => {
    if (typeof name !== 'string' || !drill || typeof drill !== 'object')
      throw new Error('Expected a named drill')
    store.savePreset(name, drill as Record<string, unknown>)
    return store.snapshot(date(today))
  })

  ipcMain.handle('progress:deletePreset', (_e, id: unknown, today: unknown) => {
    if (typeof id !== 'string') throw new Error('Expected a preset id')
    store.deletePreset(id)
    return store.snapshot(date(today))
  })

  ipcMain.handle('progress:codexUnlock', (_e, ids: unknown, today: unknown) => {
    store.unlockCodex(idList(ids))
    return store.snapshot(date(today))
  })

  ipcMain.handle('progress:weekly', (_e, week: unknown, xp: unknown, today: unknown, goal: unknown) => {
    if (
      typeof week !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(week) ||
      typeof xp !== 'number' ||
      xp < 0 ||
      xp > 1000
    )
      throw new Error('Expected a week and an amount of XP')
    return store.claimWeekly(week, xp, date(today), typeof goal === 'number' ? goal : 30)
  })

  ipcMain.handle('progress:codexSeen', (_e, ids: unknown, today: unknown) => {
    store.markCodexSeen(idList(ids))
    return store.snapshot(date(today))
  })

  ipcMain.handle('progress:savePiece', (_e, piece: unknown, today: unknown) => {
    const p = piece as PieceInput
    if (
      !p ||
      typeof p.name !== 'string' ||
      (p.source !== 'midi' && p.source !== 'progression') ||
      typeof p.meta !== 'string' ||
      typeof p.units !== 'number' ||
      !p.data ||
      typeof p.data !== 'object'
    )
      throw new Error('Expected a piece of music')
    const id = store.savePiece(p)
    return { id, snapshot: store.snapshot(date(today)) }
  })

  ipcMain.handle('progress:loadPiece', (_e, id: unknown) => {
    if (typeof id !== 'string') throw new Error('Expected a piece id')
    return store.loadPiece(id)
  })

  ipcMain.handle('progress:deletePiece', (_e, id: unknown, today: unknown) => {
    if (typeof id !== 'string') throw new Error('Expected a piece id')
    store.deletePiece(id)
    return store.snapshot(date(today))
  })

  ipcMain.handle('progress:importLegacy', (_e, legacy: unknown, today: unknown) => {
    if (legacy && typeof legacy === 'object')
      store.importLegacy(legacy as Parameters<ProgressStore['importLegacy']>[0])
    return store.snapshot(date(today))
  })

  ipcMain.handle('progress:backup', async (e) => {
    const win = BrowserWindow.fromWebContents(e.sender) ?? undefined
    const stamp = new Date().toISOString().slice(0, 10)
    const options = {
      title: 'Back up your Keyline progress',
      defaultPath: join(app.getPath('documents'), `keyline-progress-${stamp}.json`),
      filters: [{ name: 'Keyline backup', extensions: ['json'] }],
    }
    const result = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options)
    if (result.canceled || !result.filePath) return { saved: false }
    await writeFile(result.filePath, JSON.stringify(store.exportAll(), null, 1), 'utf8')
    return { saved: true, path: result.filePath }
  })

  ipcMain.handle('progress:restore', async (e, today: unknown) => {
    const win = BrowserWindow.fromWebContents(e.sender) ?? undefined
    const options = {
      title: 'Restore Keyline progress from a backup',
      properties: ['openFile' as const],
      filters: [{ name: 'Keyline backup', extensions: ['json'] }],
    }
    const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
    const file = result.filePaths[0]
    if (result.canceled || !file) return { restored: false, snapshot: store.snapshot(date(today)) }
    try {
      store.importAll(JSON.parse(await readFile(file, 'utf8')))
      return {
        restored: true,
        snapshot: store.snapshot(date(today)),
        settings: store.settingsJson() ?? undefined,
      }
    } catch (err) {
      return {
        restored: false,
        error: err instanceof SyntaxError ? 'That file isn’t valid JSON.' : (err as Error).message,
        snapshot: store.snapshot(date(today)),
      }
    }
  })

  ipcMain.handle('progress:reset', (_e, today: unknown) => {
    store.reset()
    return store.snapshot(date(today))
  })

  app.on('will-quit', () => store.close())
  return store
}
