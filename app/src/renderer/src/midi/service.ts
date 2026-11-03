import { useDevice } from '@/stores/device'
import { useSettings } from '@/stores/settings'
import { deviceDisplayName, type PortInfo, pickPreferredInput } from './devices'
import { CC_MODWHEEL, CC_SUSTAIN, parseMidiMessage } from './messages'
import { inferOctaveShift } from './octave'

export interface NoteEvent {
  type: 'noteon' | 'noteoff'
  /** The note as sent, including any octave shift. */
  note: number
  velocity: number
  /** performance.now() time base, in ms, taken from the MIDI event itself. */
  time: number
}

export type MidiEvent =
  | NoteEvent
  | { type: 'sustain'; on: boolean; time: number }
  /** The mod wheel, 0 to 1: how much vibrato an instrument with an expressive mode adds. */
  | { type: 'modwheel'; value: number; time: number }

type Listener = (event: MidiEvent) => void

const listeners = new Set<Listener>()
let access: MIDIAccess | null = null
let activeInput: MIDIInput | null = null

/** Subscribe to everything the player does on the keyboard. Returns an unsubscribe function. */
export function onMidi(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function emit(event: MidiEvent) {
  for (const l of listeners) l(event)
}

/**
 * A key pressed on the on-screen keyboard, for players without a MIDI keyboard connected. It travels the same
 * path as a real one: the held keys, the sound and the exercise all hear it.
 */
export function pressVirtual(note: number, down: boolean, velocity = 80): void {
  const device = useDevice.getState()
  const time = performance.now()
  if (down) {
    useDevice.setState({ held: [...new Set([...device.held, note])].sort((a, b) => a - b) })
    emit({ type: 'noteon', note, velocity, time })
  } else {
    useDevice.setState({ held: device.held.filter((n) => n !== note) })
    emit({ type: 'noteoff', note, velocity: 0, time })
  }
}

function toInfo(port: MIDIPort): PortInfo {
  return { id: port.id, name: port.name ?? 'Unnamed port', manufacturer: port.manufacturer ?? undefined }
}

function thruOutput(): MIDIOutput | undefined {
  const name = useSettings.getState().thruOutputName
  if (!access || !name) return undefined
  return [...access.outputs.values()].find((o) => o.name === name)
}

function handleMessage(event: MIDIMessageEvent) {
  const data = event.data
  if (!data) return
  thruOutput()?.send(data)

  const msg = parseMidiMessage(data)
  const time = event.timeStamp
  const device = useDevice.getState()

  if (msg.type === 'noteon') {
    const { calibration } = useSettings.getState()
    const octaveShift = calibration
      ? inferOctaveShift(msg.note, [calibration.low, calibration.high], device.octaveShift)
      : device.octaveShift
    useDevice.setState({
      held: [...new Set([...device.held, msg.note])].sort((a, b) => a - b),
      octaveShift,
    })
    emit({ type: 'noteon', note: msg.note, velocity: msg.velocity, time })
  } else if (msg.type === 'noteoff') {
    useDevice.setState({ held: device.held.filter((n) => n !== msg.note) })
    emit({ type: 'noteoff', note: msg.note, velocity: msg.velocity, time })
  } else if (msg.type === 'cc' && msg.controller === CC_MODWHEEL) {
    emit({ type: 'modwheel', value: msg.value / 127, time })
  } else if (msg.type === 'cc' && msg.controller === CC_SUSTAIN) {
    const on = msg.value >= 64
    if (on !== device.sustain) {
      useDevice.setState({ sustain: on })
      emit({ type: 'sustain', on, time })
    }
  }
}

function attach(input: MIDIInput | undefined) {
  if (activeInput && activeInput !== input) activeInput.onmidimessage = null
  activeInput = input ?? null
  if (activeInput) activeInput.onmidimessage = handleMessage
  useDevice.setState({
    activeInputId: activeInput?.id,
    connected: Boolean(activeInput),
    name: activeInput ? deviceDisplayName(activeInput.name ?? '') : undefined,
    held: [],
    sustain: false,
  })
}

function refreshPorts() {
  if (!access) return
  const inputs = [...access.inputs.values()].filter((p) => p.state === 'connected')
  const outputs = [...access.outputs.values()].filter((p) => p.state === 'connected')
  useDevice.setState({ inputs: inputs.map(toInfo), outputs: outputs.map(toInfo) })

  const wanted = useSettings.getState().inputName
  const chosen =
    inputs.find((p) => p.name === wanted) ??
    inputs.find(
      (p) =>
        p.id ===
        pickPreferredInput(inputs.map(toInfo), localStorage.getItem('keyline.allowVirtualMidi') === '1')?.id,
    )
  if (chosen !== activeInput) attach(chosen)
}

/** Starts listening to MIDI. Safe to call more than once. */
export async function startMidi(): Promise<void> {
  if (access) return
  if (!navigator.requestMIDIAccess) {
    useDevice.setState({ status: 'unsupported' })
    return
  }
  try {
    access = await navigator.requestMIDIAccess({ sysex: false })
  } catch {
    useDevice.setState({ status: 'denied' })
    return
  }
  access.onstatechange = () => refreshPorts()
  useDevice.setState({ status: 'ready' })
  refreshPorts()
}

/** Switch to another input and remember it. */
export function selectInput(id: string): void {
  const input = access?.inputs.get(id)
  if (!input) return
  useSettings.getState().update({ inputName: input.name ?? undefined })
  attach(input)
}

/** Forget the octave-button position, e.g. after the player resets the buttons. */
export function resetOctaveShift(): void {
  useDevice.setState({ octaveShift: 0 })
}
