import { create } from 'zustand'
import type { PortInfo } from '@/midi/devices'

export type MidiStatus = 'starting' | 'ready' | 'unsupported' | 'denied'

/** Live state of the MIDI connection. Written only by the MIDI service. */
interface DeviceState {
  status: MidiStatus
  inputs: PortInfo[]
  outputs: PortInfo[]
  activeInputId?: string
  connected: boolean
  /** Friendly device name, e.g. "MPK mini IV". */
  name?: string
  /** Notes currently held down, as received (including octave shift). */
  held: number[]
  sustain: boolean
  /** Octave-button position relative to calibration. */
  octaveShift: number
}

export const useDevice = create<DeviceState>(() => ({
  status: 'starting',
  inputs: [],
  outputs: [],
  connected: false,
  held: [],
  sustain: false,
  octaveShift: 0,
}))

export function keyCount(low?: number, high?: number): number | undefined {
  return low !== undefined && high !== undefined ? high - low + 1 : undefined
}
