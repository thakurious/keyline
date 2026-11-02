import { useSettings } from '@/stores/settings'
import { audio } from './engine'

export type UiSound = 'xp' | 'star' | 'tier' | 'level' | 'unlock' | 'achievement' | 'tick'

/** Notes (MIDI), when they sound (seconds) and how long they ring. Small rising figures; bigger moments get more notes. */
export const UI_SOUNDS: Record<UiSound, { midi: number; at: number; length?: number }[]> = {
  tick: [{ midi: 88, at: 0, length: 0.25 }],
  xp: [
    { midi: 84, at: 0, length: 0.35 },
    { midi: 91, at: 0.07, length: 0.45 },
  ],
  star: [
    { midi: 79, at: 0, length: 0.5 },
    { midi: 83, at: 0.09, length: 0.5 },
    { midi: 86, at: 0.18, length: 0.7 },
  ],
  tier: [
    { midi: 72, at: 0, length: 0.5 },
    { midi: 79, at: 0.1, length: 0.5 },
    { midi: 84, at: 0.2, length: 0.9 },
  ],
  level: [
    { midi: 72, at: 0, length: 0.5 },
    { midi: 76, at: 0.1, length: 0.5 },
    { midi: 79, at: 0.2, length: 0.5 },
    { midi: 84, at: 0.32, length: 1.1 },
  ],
  unlock: [
    { midi: 77, at: 0, length: 0.6 },
    { midi: 81, at: 0.12, length: 0.6 },
    { midi: 84, at: 0.24, length: 0.6 },
    { midi: 89, at: 0.36, length: 1.2 },
  ],
  achievement: [
    { midi: 76, at: 0, length: 0.5 },
    { midi: 83, at: 0.1, length: 0.5 },
    { midi: 88, at: 0.22, length: 1.1 },
  ],
}

/** Plays a reward sound, but only if the player has turned interface sounds on. */
export function playUiSound(sound: UiSound): void {
  if (!useSettings.getState().uiSounds) return
  audio.playUi(UI_SOUNDS[sound])
}
