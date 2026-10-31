/**
 * A minimal Standard MIDI File reader and writer: notes, sustain pedal, tempo, time and key signatures, track
 * names and programs. Everything else in a file (lyrics, SysEx, other controllers) is read past and ignored.
 *
 * Written here rather than taken from npm because the format is small and stable, we need only a sliver of it,
 * and the usual libraries (`@tonejs/midi`, `midi-file`) have not had a release since 2022 and 2023.
 */

export interface SmfNote {
  midi: number
  velocity: number
  /** Start and length, in ticks. */
  tick: number
  ticks: number
  channel: number
}

export interface SmfController {
  tick: number
  controller: number
  value: number
  channel: number
}

export interface SmfTrack {
  name?: string
  notes: SmfNote[]
  controllers: SmfController[]
  /** Program changes, in the order they appear. */
  programs: { tick: number; channel: number; program: number }[]
}

export interface Smf {
  format: 0 | 1 | 2
  /** Ticks per quarter note. */
  ppq: number
  tracks: SmfTrack[]
  tempos: { tick: number; bpm: number }[]
  timeSignatures: { tick: number; numerator: number; denominator: number }[]
  /** Sharps (+) or flats (−), and whether the key is minor. */
  keySignatures: { tick: number; sharps: number; minor: boolean }[]
}

export class SmfError extends Error {}

class Reader {
  pos = 0
  constructor(
    private bytes: Uint8Array,
    private end = bytes.length,
  ) {}

  get done(): boolean {
    return this.pos >= this.end
  }

  u8(): number {
    if (this.pos >= this.end) throw new SmfError('The file ends in the middle of a track.')
    return this.bytes[this.pos++] as number
  }

  u16(): number {
    return (this.u8() << 8) | this.u8()
  }

  u32(): number {
    return ((this.u8() << 24) >>> 0) + (this.u8() << 16) + (this.u8() << 8) + this.u8()
  }

  /** A variable-length quantity: seven bits per byte, high bit set on all but the last. */
  vlq(): number {
    let value = 0
    for (let i = 0; i < 4; i++) {
      const b = this.u8()
      value = value * 128 + (b & 0x7f)
      if (!(b & 0x80)) return value
    }
    throw new SmfError('The file has a broken length or time value.')
  }

  text(length: number): string {
    return new TextDecoder('latin1').decode(this.slice(length))
  }

  slice(length: number): Uint8Array {
    if (this.pos + length > this.end) throw new SmfError('The file ends in the middle of a track.')
    const out = this.bytes.subarray(this.pos, this.pos + length)
    this.pos += length
    return out
  }
}

/** Reads a .mid file. Throws an `SmfError` with a plain-language message if it isn't one Keyline can read. */
export function readSmf(bytes: Uint8Array): Smf {
  const r = new Reader(bytes)
  if (bytes.length < 14 || r.text(4) !== 'MThd') throw new SmfError('This isn’t a MIDI file.')
  const headerLength = r.u32()
  const format = r.u16()
  const trackCount = r.u16()
  const division = r.u16()
  r.pos = 8 + headerLength
  if (format > 2) throw new SmfError('This MIDI file uses a format Keyline doesn’t know.')
  if (division & 0x8000)
    throw new SmfError('This MIDI file counts time in video frames (SMPTE), which Keyline can’t read yet.')

  const smf: Smf = {
    format: format as Smf['format'],
    ppq: division || 480,
    tracks: [],
    tempos: [],
    timeSignatures: [],
    keySignatures: [],
  }

  for (let t = 0; t < trackCount && r.pos + 8 <= bytes.length; t++) {
    const id = r.text(4)
    const length = r.u32()
    const end = Math.min(bytes.length, r.pos + length)
    if (id !== 'MTrk') {
      r.pos = end
      continue
    }
    smf.tracks.push(readTrack(new Reader(bytes, end), r.pos, smf))
    r.pos = end
  }
  smf.tempos.sort((a, b) => a.tick - b.tick)
  smf.timeSignatures.sort((a, b) => a.tick - b.tick)
  smf.keySignatures.sort((a, b) => a.tick - b.tick)
  return smf
}

function readTrack(r: Reader, start: number, smf: Smf): SmfTrack {
  r.pos = start
  const track: SmfTrack = { notes: [], controllers: [], programs: [] }
  // Notes still sounding, by channel and pitch. A list, because the same key can be struck again before release.
  const open = new Map<number, { tick: number; velocity: number }[]>()
  let tick = 0
  let running = 0

  const close = (channel: number, midi: number, at: number) => {
    const list = open.get(channel * 128 + midi)
    const on = list?.shift()
    if (on) track.notes.push({ midi, velocity: on.velocity, tick: on.tick, ticks: at - on.tick, channel })
  }

  while (!r.done) {
    tick += r.vlq()
    let status = r.u8()
    if (status < 0x80) {
      // Running status: the byte we read is the first data byte of a message like the last one.
      if (!running) throw new SmfError('The file has a message with no status byte.')
      r.pos--
      status = running
    }
    if (status === 0xff) {
      const type = r.u8()
      const data = r.slice(r.vlq())
      if (type === 0x2f) break
      if (type === 0x03 && track.name === undefined)
        track.name = new TextDecoder('latin1').decode(data).trim()
      if (type === 0x51 && data.length >= 3) {
        const micros = ((data[0] as number) << 16) | ((data[1] as number) << 8) | (data[2] as number)
        if (micros > 0) smf.tempos.push({ tick, bpm: 60_000_000 / micros })
      }
      if (type === 0x58 && data.length >= 2)
        smf.timeSignatures.push({ tick, numerator: data[0] as number, denominator: 2 ** (data[1] as number) })
      if (type === 0x59 && data.length >= 2)
        smf.keySignatures.push({ tick, sharps: ((data[0] as number) << 24) >> 24, minor: data[1] === 1 })
      continue
    }
    if (status === 0xf0 || status === 0xf7) {
      r.slice(r.vlq())
      continue
    }
    running = status
    const kind = status & 0xf0
    const channel = status & 0x0f
    const a = r.u8()
    const b = kind === 0xc0 || kind === 0xd0 ? 0 : r.u8()
    if (kind === 0x90 && b > 0) {
      const key = channel * 128 + a
      open.set(key, [...(open.get(key) ?? []), { tick, velocity: b }])
    } else if (kind === 0x80 || kind === 0x90) {
      close(channel, a, tick)
    } else if (kind === 0xb0) {
      track.controllers.push({ tick, controller: a, value: b, channel })
    } else if (kind === 0xc0) {
      track.programs.push({ tick, channel, program: a })
    }
  }
  // Notes never released end with the track.
  for (const [key, list] of open) for (const _ of list) close(Math.floor(key / 128), key % 128, tick)
  track.notes.sort((x, y) => x.tick - y.tick || x.midi - y.midi)
  return track
}

// ------------------------------------------------------------------ Writing

export interface SmfWriteTrack {
  name?: string
  channel?: number
  program?: number
  notes: Omit<SmfNote, 'channel'>[]
  controllers?: Omit<SmfController, 'channel'>[]
}

export interface SmfWriteOptions {
  ppq?: number
  bpm: number
  timeSignature?: [number, number]
  tracks: SmfWriteTrack[]
}

function vlq(value: number): number[] {
  let v = Math.max(0, Math.round(value))
  const out = [v & 0x7f]
  v = Math.floor(v / 128)
  while (v > 0) {
    out.unshift((v & 0x7f) | 0x80)
    v = Math.floor(v / 128)
  }
  return out
}

function u32(n: number): number[] {
  return [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff]
}

function chunk(id: string, data: number[]): number[] {
  return [...[...id].map((c) => c.charCodeAt(0)), ...u32(data.length), ...data]
}

function textMeta(type: number, text: string): number[] {
  const bytes = [...new TextEncoder().encode(text)]
  return [0xff, type, ...vlq(bytes.length), ...bytes]
}

/** Lays timed events out as a track: delta times, in order, ending with End of Track. */
function encodeTrack(events: { tick: number; order: number; bytes: number[] }[]): number[] {
  const sorted = [...events].sort((a, b) => a.tick - b.tick || a.order - b.order)
  const out: number[] = []
  let last = 0
  for (const e of sorted) {
    const tick = Math.max(last, Math.round(e.tick))
    out.push(...vlq(tick - last), ...e.bytes)
    last = tick
  }
  out.push(0, 0xff, 0x2f, 0)
  return chunk('MTrk', out)
}

/**
 * Writes a format 1 file: a conductor track with the tempo and time signature, then one track per part, so a DAW
 * opens each part on its own track.
 */
export function writeSmf(options: SmfWriteOptions): Uint8Array {
  const ppq = options.ppq ?? 480
  const [num, den] = options.timeSignature ?? [4, 4]
  const micros = Math.round(60_000_000 / options.bpm)
  const conductor = encodeTrack([
    { tick: 0, order: 0, bytes: [0xff, 0x51, 3, (micros >> 16) & 0xff, (micros >> 8) & 0xff, micros & 0xff] },
    { tick: 0, order: 0, bytes: [0xff, 0x58, 4, num, Math.round(Math.log2(den)), 24, 8] },
  ])

  const tracks = options.tracks.map((t) => {
    const ch = (t.channel ?? 0) & 0x0f
    const clamp = (v: number) => Math.max(0, Math.min(127, Math.round(v)))
    const events: { tick: number; order: number; bytes: number[] }[] = []
    if (t.name) events.push({ tick: 0, order: 0, bytes: textMeta(0x03, t.name) })
    if (t.program !== undefined) events.push({ tick: 0, order: 1, bytes: [0xc0 | ch, clamp(t.program)] })
    for (const c of t.controllers ?? [])
      events.push({ tick: c.tick, order: 2, bytes: [0xb0 | ch, clamp(c.controller), clamp(c.value)] })
    for (const n of t.notes) {
      // At the same tick a release comes before a new strike, so repeated notes don't swallow each other.
      events.push({ tick: n.tick + Math.max(1, n.ticks), order: 3, bytes: [0x80 | ch, clamp(n.midi), 64] })
      events.push({
        tick: n.tick,
        order: 4,
        bytes: [0x90 | ch, clamp(n.midi), Math.max(1, clamp(n.velocity))],
      })
    }
    return encodeTrack(events)
  })

  const header = chunk('MThd', [0, 1, 0, tracks.length + 1, (ppq >> 8) & 0xff, ppq & 0xff])
  return new Uint8Array([...header, ...conductor, ...tracks.flat()])
}
