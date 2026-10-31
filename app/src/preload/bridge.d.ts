/** The API the preload script exposes to the renderer as `window.keyline`. */
export interface KeylineBridge {
  platform: NodeJS.Platform | string
  versions: { electron: string; chrome: string }
}

declare global {
  interface Window {
    keyline: KeylineBridge
  }
}
