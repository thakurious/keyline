import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_STUDIO, type StudioState } from '@/audio/studio'
import type { SkinSlot } from '@/engine/skins'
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

/** How the player moves between screens: a sidebar, the keys along the bottom, or four headings along the top. */
export type NavStyle = 'classic' | 'octave' | 'compass'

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
  /** Which kind of navigation the shell draws (Settings, Navigation). */
  navStyle: NavStyle
  /** Small sounds that go with rewards. Off until the player turns them on. */
  uiSounds: boolean
  /** Instruments the player has been shown as unlocked, so new ones can be pointed out. Unset until first load. */
  seenInstruments?: string[]
  /** Octaves the sound is moved up or down from where the instrument is placed for this keyboard, -2 to 2. */
  soundOctave: number
  /** 0 to 1. */
  volume: number
  metronomeVolume: number
  /** The metronome clicks in Tempo mode. Turned off, it stays off. */
  metronomeOn: boolean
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
  /** The looks worn, by slot (docs/08 §5). A slot with nothing chosen, or a look no longer owned, wears its default. */
  equipped: Partial<Record<SkinSlot, string>>
  /** Looks the player has been shown as earned, so new ones can be pointed out. Unset until first load. */
  seenSkins?: string[]
}

export const DEFAULT_SETTINGS: Settings = {
  middleC: 3,
  instrument: 'piano',
  motion: 'full',
  navStyle: 'classic',
  uiSounds: false,
  soundOctave: 0,
  volume: 0.8,
  metronomeVolume: 0.45,
  metronomeOn: true,
  dailyBudgetMin: 30,
  timingWindow: 'standard',
  keyLabels: 'all',
  showFingers: true,
  leftHand: false,
  gradeVelocity: true,
  colourBlindNotes: false,
  studio: DEFAULT_STUDIO,
  equipped: {},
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
      // What the player bought with Studio credit was earned by playing, so it is kept.
      reset: () =>
        set((s) => ({
          ...DEFAULT_SETTINGS,
          studio: s.studio,
          calibration: undefined,
          inputName: undefined,
          thruOutputName: undefined,
        })),
    }),
    {
      name: 'keyline.settings',
      version: 2,
      // Version 2 prints every note name by default; a profile still on the old default ("C only") gets it too.
      migrate: (persisted, version) => {
        const state = persisted as Partial<Settings>
        if (version < 2 && state.keyLabels === 'c') state.keyLabels = 'all'
        return state as SettingsStore
      },
    },
  ),
)

export const TIMING_WINDOW_MS: Record<TimingWindow, number> = { relaxed: 120, standard: 80, tight: 40 }
