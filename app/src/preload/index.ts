import { contextBridge } from 'electron'
import type { KeylineBridge } from './bridge'

const bridge: KeylineBridge = {
  platform: process.platform,
  versions: {
    electron: process.versions.electron ?? '',
    chrome: process.versions.chrome ?? '',
  },
}

contextBridge.exposeInMainWorld('keyline', bridge)
