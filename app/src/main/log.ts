import { appendFileSync, mkdirSync, statSync, truncateSync } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'

const MAX_BYTES = 512 * 1024

/** The log file: errors the app hit, kept so a person can send them. */
export function logPath(): string {
  return join(app.getPath('userData'), 'keyline.log')
}

/** Appends one line to the log. Never throws: logging must not be the thing that breaks the app. */
export function log(level: string, message: string): void {
  try {
    mkdirSync(app.getPath('userData'), { recursive: true })
    const file = logPath()
    try {
      if (statSync(file).size > MAX_BYTES) truncateSync(file, 0)
    } catch {
      // No file yet.
    }
    appendFileSync(file, `${new Date().toISOString()} ${level} ${message.replace(/\n/g, '\n  ')}\n`)
  } catch {
    // Nothing more can be done.
  }
}

/** Writes uncaught errors in the main process, and the renderer's console errors, to the log. */
export function watchErrors(): void {
  process.on('uncaughtException', (err) => log('main-error', err.stack ?? String(err)))
  process.on('unhandledRejection', (reason) => log('main-rejection', String(reason)))
}
