import { contextBridge, ipcRenderer } from 'electron'
import type { KeylineBridge } from './bridge'

const bridge: KeylineBridge = {
  platform: process.platform,
  versions: {
    electron: process.versions.electron ?? '',
    chrome: process.versions.chrome ?? '',
  },
  progress: {
    load: (today) => ipcRenderer.invoke('progress:load', today),
    record: (record) => ipcRenderer.invoke('progress:record', record),
    markChapterKnown: (n, today) => ipcRenderer.invoke('progress:chapter', n, today),
    setDailyTasks: (today, tasks) => ipcRenderer.invoke('progress:dailyTasks', today, tasks),
    theory: (id, state, score, today, goal) =>
      ipcRenderer.invoke('progress:theory', id, state, score, today, goal),
    placement: (passed, today, goal) => ipcRenderer.invoke('progress:placement', passed, today, goal),
    savePreset: (name, drill, today) => ipcRenderer.invoke('progress:savePreset', name, drill, today),
    deletePreset: (id, today) => ipcRenderer.invoke('progress:deletePreset', id, today),
    unlockCodex: (ids, today) => ipcRenderer.invoke('progress:codexUnlock', ids, today),
    claimWeekly: (week, xp, today, goal) => ipcRenderer.invoke('progress:weekly', week, xp, today, goal),
    markCodexSeen: (ids, today) => ipcRenderer.invoke('progress:codexSeen', ids, today),
    savePiece: (piece, today) => ipcRenderer.invoke('progress:savePiece', piece, today),
    loadPiece: (id) => ipcRenderer.invoke('progress:loadPiece', id),
    deletePiece: (id, today) => ipcRenderer.invoke('progress:deletePiece', id, today),
    importLegacy: (legacy, today) => ipcRenderer.invoke('progress:importLegacy', legacy, today),
    backup: () => ipcRenderer.invoke('progress:backup'),
    restore: (today) => ipcRenderer.invoke('progress:restore', today),
    reset: (today) => ipcRenderer.invoke('progress:reset', today),
  },
  app: {
    info: () => ipcRenderer.invoke('app:info'),
    show: (what) => ipcRenderer.invoke('app:show', what),
  },
  settings: {
    load: () => ipcRenderer.invoke('settings:load'),
    save: (json) => ipcRenderer.invoke('settings:save', json),
  },
  film: {
    takes: () => ipcRenderer.invoke('film:takes'),
    save: (take) => ipcRenderer.invoke('film:save', take),
    projects: () => ipcRenderer.invoke('film:projects'),
    createProject: (input) => ipcRenderer.invoke('film:createProject', input),
    deleteProject: (id) => ipcRenderer.invoke('film:deleteProject', id),
  },
  files: {
    saveMidi: (bytes, name) => ipcRenderer.invoke('files:saveMidi', bytes, name),
    saveAudio: (bytes, name) => ipcRenderer.invoke('files:saveAudio', bytes, name),
  },
}

contextBridge.exposeInMainWorld('keyline', bridge)
