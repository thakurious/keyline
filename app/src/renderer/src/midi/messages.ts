/** Decoding raw MIDI bytes into the few message types Keyline uses. */

export type MidiMessage =
  | { type: 'noteon'; channel: number; note: number; velocity: number }
  | { type: 'noteoff'; channel: number; note: number; velocity: number }
  | { type: 'cc'; channel: number; controller: number; value: number }
  | { type: 'pitchbend'; channel: number; value: number }
  | { type: 'other' }

export const CC_MOD_WHEEL = 1
export const CC_MODWHEEL = 1
export const CC_SUSTAIN = 64

export function parseMidiMessage(data: Uint8Array | number[]): MidiMessage {
  const status = data[0] ?? 0
  const kind = status & 0xf0
  const channel = status & 0x0f
  const a = data[1] ?? 0
  const b = data[2] ?? 0
  switch (kind) {
    case 0x90:
      // A note-on with velocity 0 is a note-off; many keyboards send it that way.
      return b === 0
        ? { type: 'noteoff', channel, note: a, velocity: 0 }
        : { type: 'noteon', channel, note: a, velocity: b }
    case 0x80:
      return { type: 'noteoff', channel, note: a, velocity: b }
    case 0xb0:
      return { type: 'cc', channel, controller: a, value: b }
    case 0xe0:
      // 14-bit value, centred on 0: -8192 … 8191.
      return { type: 'pitchbend', channel, value: ((b << 7) | a) - 8192 }
    default:
      return { type: 'other' }
  }
}
