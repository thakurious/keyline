import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_STUDIO, type StudioState } from '@/audio/studio'
import type { Take } from '@/engine/take'
import type { MiddleC } from '@/lib/music'

export interface Calibration {
  /** Device the range was measured on. */
  deviceName: string
  /** Lowest and highest keys at octave 0, as MIDI notes. */
  low: number
  high: number
  at: string
}

export type TimingWindow = 'relaxed' | 'standard' | 'tight'
export type KeyLabels = 'none' | 'c' | 'all'

export type MotionSetting = 'full' | 'reduced' | 'minimal'

/** The first tune the player played, kept as the opening line of their film (docs/04 §3, until the takes table). */
export interface FirstTake {
  take: Take
  tempo: number
  title: string
  at: string
}

export interface Settings {
  /** Chosen MIDI input, by port name (port ids can change between sessions). */
  inputName?: string
  /** Optional MIDI output that receives everything played, e.g. a virtual port into a DAW. */
  thruOutputName?: string
  calibration?: Calibration
  middleC: MiddleC
  /** Measured delay between hearing a click and the key arriving, in ms. Used when grading timing. */
  inputOffsetMs?: number
  instrument: string
  /** How much the interface moves: everything, a quiet fade only, or nothing. */
  motion: MotionSetting
  /** Small sounds that go with rewards. Off until the player turns them on. */
  uiSounds: boolean
  /** Instruments the player has been shown as unlocked, so new ones can be pointed out. Unset until first load. */
  seenInstruments?: string[]
  /** 0 to 1. */
  volume: number
  metronomeVolume: number
  dailyBudgetMin: number
  timingWindow: TimingWindow
  keyLabels: KeyLabels
  showFingers: boolean
  /** Left-hand mode (docs/01 §5): scales and five-finger lines are fingered, and named, for the left hand. */
  leftHand: boolean
  gradeVelocity: boolean
  colourBlindNotes: boolean
  /** What the player asked to be called. */
  playerName?: string
  /** What they told us at the start: new to theory, theory but not playing, or playing a little. */
  level?: 'new' | 'theory' | 'some'
  /** The first-run welcome is finished (or was never needed: progress from before it existed). */
  onboarded?: boolean
  /** Where the welcome is up to, so measuring the keyboard on its own screen can come back to it. */
  welcomeStep?: number
  /** The room and microphone, and the upgrades bought with Studio credit. */
  studio: StudioState
  /** The first tune played in the welcome. */
  firstTake?: FirstTake
}

export const DEFAULT_SETTINGS: Settings = {
  middleC: 3,
  instrument: 'piano',
  motion: 'full',
  uiSounds: false,
  volume: 0.8,
  metronomeVolume: 0.45,
  dailyBudgetMin: 30,
  timingWindow: 'standard',
  keyLabels: 'c',
  showFingers: true,
  leftHand: false,
  gradeVelocity: true,
  colourBlindNotes: false,
  studio: DEFAULT_STUDIO,
}

interface SettingsStore extends Settings {
  update: (patch: Partial<Settings>) => void
  reset: () => void
}

/**
 * User preferences, kept in local storage. Progress lives in the SQLite database instead (src/main/progress).
 */
export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => set(patch),
      reset: () =>
        set({
          ...DEFAULT_SETTINGS,
          calibration: undefined,
          firstTake: undefined,
          inputName: undefined,
          thruOutputName: undefined,
        }),
    }),
    { name: 'keyline.settings', version: 1 },
  ),
)

export const TIMING_WINDOW_MS: Record<TimingWindow, number> = { relaxed: 120, standard: 80, tight: 40 }
