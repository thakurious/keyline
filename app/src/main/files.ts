import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { logPath } from './log'

/** Characters that can't appear in a file name on one platform or another (control characters too). */
const UNSAFE = /[<>:"/\\|?*]+/g

function safeName(name: string): string {
  const printable = [...name].filter((c) => c.charCodeAt(0) >= 32).join('')
  return printable.replace(UNSAFE, ' ').trim().slice(0, 100)
}

/** Saving files the player asked for: a take as a .mid, through the system's save dialog. */
export function registerFiles(): void {
  // What About shows, and the two folders a person may need to find.
  ipcMain.handle('app:info', () => ({
    version: app.getVersion(),
    dataPath: app.getPath('userData'),
    logPath: logPath(),
  }))
  ipcMain.handle('app:show', (_e, what: unknown) => {
    if (what === 'data') void shell.openPath(app.getPath('userData'))
    else if (what === 'log') shell.showItemInFolder(logPath())
    else if (what === 'licences')
      void shell.openPath(
        join(app.isPackaged ? process.resourcesPath : join(app.getAppPath(), 'resources'), 'licences'),
      )
  })

  ipcMain.handle('files:saveMidi', async (e, bytes: unknown, name: unknown) => {
    if (
      !(bytes instanceof Uint8Array) ||
      bytes.length < 14 ||
      new TextDecoder().decode(bytes.subarray(0, 4)) !== 'MThd'
    )
      throw new Error('Expected a MIDI file')
    const base = safeName(typeof name === 'string' ? name : '') || 'Keyline take'
    const win = BrowserWindow.fromWebContents(e.sender) ?? undefined
    const options = {
      title: 'Save your take as a MIDI file',
      defaultPath: join(app.getPath('documents'), `${base}.mid`),
      filters: [{ name: 'MIDI file', extensions: ['mid'] }],
    }
    const result = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options)
    if (result.canceled || !result.filePath) return { saved: false }
    await writeFile(result.filePath, bytes)
    return { saved: true, path: result.filePath }
  })

  ipcMain.handle('files:saveAudio', async (e, bytes: unknown, name: unknown) => {
    if (
      !(bytes instanceof Uint8Array) ||
      bytes.length < 44 ||
      new TextDecoder().decode(bytes.subarray(0, 4)) !== 'RIFF'
    )
      throw new Error('Expected a WAV file')
    const base = safeName(typeof name === 'string' ? name : '') || 'Keyline reel'
    const win = BrowserWindow.fromWebContents(e.sender) ?? undefined
    const options = {
      title: 'Save your reel as an audio file',
      defaultPath: join(app.getPath('documents'), `${base}.wav`),
      filters: [{ name: 'WAV audio', extensions: ['wav'] }],
    }
    const result = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options)
    if (result.canceled || !result.filePath) return { saved: false }
    await writeFile(result.filePath, bytes)
    return { saved: true, path: result.filePath }
  })
}
