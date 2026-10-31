import { writeSmf } from '@/midi/smf'

/** Something the player did on the keyboard during an attempt, as it happened. */
export type TakeEvent =
  | { type: 'noteon' | 'noteoff'; note: number; velocity: number; time: number }
  | { type: 'sustain'; on: boolean; time: number }

/** One attempt at an exercise, recorded exactly as played (notes as sent, including any octave shift). */
export interface Take {
  events: TakeEvent[]
  /**
   * When beat 1 was, in the same clock as the events (tempo mode), so the take lines up with the bar lines.
   * Wait mode has no beat, so the take starts with its first note.
   */
  zero?: number
  /** When the attempt finished; notes still held then end here. */
  end: number
}

export interface TakeNote {
  midi: number
  velocity: number
  /** Milliseconds from the start of the take. */
  start: number
  dur: number
}

/** The notes of a take, paired from presses and releases, and the sustain pedal, timed from the take's start. */
export function takeNotes(take: Take): { notes: TakeNote[]; pedal: { time: number; on: boolean }[] } {
  const firstNote = take.events.find((e) => e.type === 'noteon')
  const zero = take.zero ?? firstNote?.time ?? 0
  const open = new Map<number, { time: number; velocity: number }>()
  const notes: TakeNote[] = []
  const pedal: { time: number; on: boolean }[] = []
  const close = (midi: number, time: number) => {
    const on = open.get(midi)
    if (!on) return
    open.delete(midi)
    notes.push({ midi, velocity: on.velocity, start: on.time - zero, dur: Math.max(10, time - on.time) })
  }
  for (const e of take.events) {
    if (e.type === 'sustain') pedal.push({ time: e.time - zero, on: e.on })
    else if (e.type === 'noteon') {
      close(e.note, e.time)
      open.set(e.note, { time: e.time, velocity: e.velocity })
    } else close(e.note, e.time)
  }
  for (const midi of [...open.keys()]) close(midi, Math.max(take.end, open.get(midi)?.time ?? 0))
  notes.sort((a, b) => a.start - b.start || a.midi - b.midi)
  return { notes, pedal }
}

const PPQ = 480

/**
 * A session's takes as a MIDI file to drag into a DAW: one track, each exercise starting on a new bar with a bar's
 * rest after the one before. Timing is kept exactly as played, at the session's tempo.
 */
export function takesToMidi(
  takes: { take?: Take; beatsPerBar: number }[],
  options: { bpm: number; name: string },
): Uint8Array | undefined {
  const msPerTick = 60000 / options.bpm / PPQ
  const notes: { midi: number; velocity: number; tick: number; ticks: number }[] = []
  const controllers: { tick: number; controller: number; value: number }[] = []
  let barStart = 0
  for (const { take, beatsPerBar } of takes) {
    if (!take) continue
    const { notes: played, pedal } = takeNotes(take)
    if (!played.length) continue
    const barTicks = beatsPerBar * PPQ
    // Anything played before beat 1 (a pickup, or an early first note) still belongs to this exercise.
    const lead = Math.max(0, -Math.min(...played.map((n) => n.start), ...pedal.map((p) => p.time)))
    const offset = barStart + Math.ceil(lead / msPerTick / barTicks) * barTicks
    for (const n of played)
      notes.push({
        midi: n.midi,
        velocity: n.velocity,
        tick: offset + Math.round(n.start / msPerTick),
        ticks: Math.max(1, Math.round(n.dur / msPerTick)),
      })
    for (const p of pedal)
      controllers.push({
        tick: Math.max(0, offset + Math.round(p.time / msPerTick)),
        controller: 64,
        value: p.on ? 127 : 0,
      })
    const last = Math.max(...notes.map((n) => n.tick + n.ticks))
    barStart = (Math.ceil(last / barTicks) + 1) * barTicks
  }
  if (!notes.length) return undefined
  return writeSmf({
    ppq: PPQ,
    bpm: options.bpm,
    tracks: [{ name: options.name, program: 0, notes, controllers }],
  })
}
