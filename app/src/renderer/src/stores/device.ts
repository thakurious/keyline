import { create } from 'zustand'
import type { MiddleC } from '@/lib/music'

/** The connected MIDI keyboard. Filled in by the MIDI layer (build step 2). */
interface DeviceState {
  connected: boolean
  name?: string
  /** Calibrated range, as MIDI note numbers. */
  range?: [number, number]
  octaveShift: number
  middleC: MiddleC
}

export const useDevice = create<DeviceState>(() => ({
  connected: false,
  octaveShift: 0,
  middleC: 3,
}))

export function keyCount(range?: [number, number]): number | undefined {
  return range ? range[1] - range[0] + 1 : undefined
}
