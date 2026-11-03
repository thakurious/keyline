import { join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { app, BrowserWindow, net, protocol, session, shell } from 'electron'
import { registerFiles } from './files'
import { log, watchErrors } from './log'
import { registerProgress } from './progress/ipc'

const isMac = process.platform === 'darwin'
const devServerUrl = process.env.ELECTRON_RENDERER_URL

// Keyline is an instrument: a key press must make a sound without a click on the page first.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')

// Bundled assets (instrument samples) are served to the renderer as keyline-asset://samples/<path>.
const ASSET_SCHEME = 'keyline-asset'
protocol.registerSchemesAsPrivileged([
  {
    scheme: ASSET_SCHEME,
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true },
  },
])

function registerAssetProtocol(): void {
  const assetRoot = app.isPackaged ? process.resourcesPath : join(app.getAppPath(), 'resources')
  protocol.handle(ASSET_SCHEME, async (request) => {
    const url = new URL(request.url)
    const file = resolve(assetRoot, decodeURIComponent(url.host + url.pathname))
    // Never serve anything outside the asset folder.
    if (!file.startsWith(assetRoot + sep)) return new Response('Not found', { status: 404 })
    const response = await net.fetch(pathToFileURL(file).toString())
    // The renderer loads from file://, which counts as a different origin, so allow it explicitly.
    const headers = new Headers(response.headers)
    headers.set('Access-Control-Allow-Origin', '*')
    return new Response(response.body, { status: response.status, headers })
  })
}

// The only browser permission Keyline needs is Web MIDI. Current Chromium gates all Web MIDI access
// behind the `midiSysex` permission, even when the page never sends SysEx, so both are allowed.
const ALLOWED_PERMISSIONS = new Set(['midi', 'midiSysex'])

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1100,
    minHeight: 720,
    show: false,
    title: 'Keyline',
    backgroundColor: '#0c0e14',
    titleBarStyle: isMac ? 'hiddenInset' : 'hidden',
    ...(isMac ? {} : { titleBarOverlay: { color: '#07080c', symbolColor: '#a4a8b4', height: 36 } }),
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  })

  win.once('ready-to-show', () => win.show())
  // Errors the interface reports go to the log file, with where they came from.
  win.webContents.on('console-message', (event) => {
    const { level, message, sourceId, lineNumber } = event as unknown as {
      level: string | number
      message: string
      sourceId?: string
      lineNumber?: number
    }
    if (level === 'error' || level === 3)
      log('renderer-error', `${message} (${sourceId ?? ''}:${lineNumber ?? ''})`)
  })
  win.webContents.on('render-process-gone', (_e, details) => log('renderer-gone', details.reason))

  // External links open in the user's browser; the app window never navigates away from Keyline.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    if (devServerUrl && url.startsWith(devServerUrl)) return
    event.preventDefault()
  })

  if (devServerUrl) void win.loadURL(devServerUrl)
  else void win.loadFile(join(import.meta.dirname, '../renderer/index.html'))

  return win
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows()
    if (!win) return
    if (win.isMinimized()) win.restore()
    win.focus()
  })

  watchErrors()
  void app.whenReady().then(() => {
    registerAssetProtocol()
    registerProgress()
    registerFiles()
    session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) =>
      callback(ALLOWED_PERMISSIONS.has(permission)),
    )
    session.defaultSession.setPermissionCheckHandler((_wc, permission) => ALLOWED_PERMISSIONS.has(permission))

    createWindow()
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })

  app.on('window-all-closed', () => {
    if (!isMac) app.quit()
  })
}
