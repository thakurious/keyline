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
    savePreset: (name, drill, today) => ipcRenderer.invoke('progress:savePreset', name, drill, today),
    deletePreset: (id, today) => ipcRenderer.invoke('progress:deletePreset', id, today),
    importLegacy: (legacy, today) => ipcRenderer.invoke('progress:importLegacy', legacy, today),
    backup: () => ipcRenderer.invoke('progress:backup'),
    restore: (today) => ipcRenderer.invoke('progress:restore', today),
    reset: (today) => ipcRenderer.invoke('progress:reset', today),
  },
}

contextBridge.exposeInMainWorld('keyline', bridge)
