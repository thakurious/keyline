import { create } from 'zustand'
import {
  type InstrumentDef,
  instrumentById,
  nearestSample,
  type SampleRef,
  samplesFor,
  velocityGain,
  zoneFor,
} from './instruments'
import { micById, roomById } from './studio'
import { encodeWav } from './wav'

interface AudioState {
  instrumentId?: string
  loading: boolean
  error?: string
  /** The instrument that could not be loaded, until it loads or another is chosen. */
  failed?: string
  /** Reported output latency of the sound card path, in ms. */
  outputLatencyMs?: number
}

export const useAudio = create<AudioState>(() => ({ loading: false }))

interface Voice {
  source: AudioBufferSourceNode
  gain: GainNode
}

interface LoadedSample extends SampleRef {
  buffer: AudioBuffer
}

const SAMPLE_URL = 'keyline-asset://'

/** A sound the film schedules: notes in seconds from the start. */
export interface FilmSound {
  instrument: string
  notes: { midi: number; start: number; dur: number; velocity: number }[]
  /** The part's level in the mix (1 is unchanged) and where it sits from -1 (left) to 1 (right). */
  gain?: number
  pan?: number
  /** The top of the sound in Hz, above which it is rolled off. */
  lowpass?: number
}

/** Starts one note of an instrument at `t` and lets it go after `dur`, on any context (live or offline). */
function scheduleNote(
  ctx: BaseAudioContext,
  dest: AudioNode,
  def: InstrumentDef,
  loaded: Map<string, LoadedSample[]>,
  note: { midi: number; velocity: number },
  t: number,
  dur: number,
): AudioBufferSourceNode | undefined {
  const sample = nearestSample(loaded.get(zoneFor(def, note.midi).folder) ?? [], note.midi)
  if (!sample) return undefined
  const source = ctx.createBufferSource()
  source.buffer = sample.buffer
  source.playbackRate.value = 2 ** ((note.midi - sample.midi) / 12)
  const gain = ctx.createGain()
  const level = def.gain * velocityGain(note.velocity)
  const held = Math.max(t + dur, t + def.attack)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(level, t + def.attack)
  gain.gain.setValueAtTime(level, held)
  gain.gain.setTargetAtTime(0, held, def.release / 3)
  let node: AudioNode = source
  if (def.velocityFilter) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1500 + (note.velocity / 127) ** 2 * 16000
    source.connect(filter)
    node = filter
  }
  node.connect(gain).connect(dest)
  source.start(t)
  // Stop only once the tail has died to nothing, so the note never ends on a step.
  source.stop(held + def.release * 3)
  return source
}

/** A room's reverb tail: stereo noise that dies away over `seconds`. */
function impulse(ctx: BaseAudioContext, seconds: number, decay: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** decay
  }
  return buffer
}

/** One part's place in the mix: its level, its position on the stage, and how much of it goes to the room. */
function mixStrip(ctx: BaseAudioContext, dest: AudioNode, sound: FilmSound, send?: AudioNode): AudioNode {
  const level = ctx.createGain()
  level.gain.value = sound.gain ?? 1
  const pan = ctx.createStereoPanner()
  pan.pan.value = sound.pan ?? 0
  let head: AudioNode = level
  if (sound.lowpass) {
    const soften = ctx.createBiquadFilter()
    soften.type = 'lowpass'
    soften.frequency.value = sound.lowpass
    soften.Q.value = 0.5
    level.connect(soften)
    head = soften
  }
  head.connect(pan)
  pan.connect(dest)
  if (send) pan.connect(send)
  return level
}

/**
 * A concert hall's tail for the film mix: a short run of early reflections, then a diffuse tail that dies away over about
 * `seconds` and goes darker as it goes, as a real room does (high notes fade before low ones).
 */
function hallImpulse(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  const predelay = Math.floor(ctx.sampleRate * 0.018)
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel)
    let low = 0
    for (let i = predelay; i < length; i++) {
      const t = (i - predelay) / (length - predelay)
      // Brighter at first, darker later: a one-pole low-pass that closes over the tail.
      const open = 0.55 * (1 - t) ** 2 + 0.05
      low += open * (Math.random() * 2 - 1 - low)
      data[i] = low * 6 * Math.exp(-6.2 * t)
    }
    // Early reflections from the walls, a little different in each ear.
    for (const [ms, g] of [
      [23, 0.5],
      [31, 0.4],
      [44, 0.35],
      [57, 0.3],
      [71, 0.25],
    ] as const) {
      const at = Math.floor(((ms + channel * 3) * ctx.sampleRate) / 1000)
      if (at < length) data[at] = (data[at] as number) + g * (channel ? -1 : 1)
    }
  }
  return buffer
}

/**
 * Keyline's sampler. One AudioContext, one instrument at a time, low-latency settings.
 * Notes pick the nearest recorded sample and re-pitch it.
 */
class AudioEngine {
  private ctx?: AudioContext
  private master?: GainNode
  private instBus?: GainNode
  private clickBus?: GainNode
  private uiBus?: GainNode
  // The studio: the instruments pass through a tone filter, then straight on (dry) and through a room (wet).
  private tone?: BiquadFilterNode
  private dry?: GainNode
  private room?: ConvolverNode
  private wet?: GainNode
  private roomId = ''
  // The film mix's own hall, used when the studio has no room, so an ensemble is never heard dry.
  private filmSend?: GainNode
  // Vibrato: one slow oscillator, shared by every voice of an instrument with an expressive mode.
  private vibrato?: GainNode
  private expressive = false
  // Moves the sound of what the player plays by whole octaves, so a 25-key keyboard still lands where an instrument sounds good.
  private transpose = 0
  private clickVolume = 0.45
  private clickMuted = false
  private def: InstrumentDef = instrumentById('piano')
  private loaded = new Map<string, LoadedSample[]>()
  private bufferCache = new Map<string, Promise<AudioBuffer>>()
  private voices = new Map<number, Voice[]>()
  private sustainOn = false
  private sustained = new Set<number>()
  private loadToken = 0

  private context(): AudioContext {
    if (!this.ctx) {
      const ctx = new AudioContext({ latencyHint: 'interactive' })
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -6
      limiter.ratio.value = 12
      limiter.attack.value = 0.002
      limiter.release.value = 0.15
      this.master = ctx.createGain()
      this.instBus = ctx.createGain()
      this.clickBus = ctx.createGain()
      this.uiBus = ctx.createGain()
      this.uiBus.gain.value = 0.35
      this.tone = ctx.createBiquadFilter()
      this.tone.type = 'lowpass'
      this.tone.frequency.value = 20000
      this.dry = ctx.createGain()
      this.room = ctx.createConvolver()
      this.wet = ctx.createGain()
      this.wet.gain.value = 0
      this.instBus.connect(this.tone)
      this.tone.connect(this.dry).connect(this.master)
      this.tone.connect(this.room).connect(this.wet).connect(this.master)
      this.clickBus.connect(this.master)
      this.uiBus.connect(this.master)
      this.master.connect(limiter).connect(ctx.destination)
      const lfo = ctx.createOscillator()
      lfo.frequency.value = 5.4
      this.vibrato = ctx.createGain()
      this.vibrato.gain.value = 0
      lfo.connect(this.vibrato)
      lfo.start()
      this.ctx = ctx
      useAudio.setState({ outputLatencyMs: ((ctx.baseLatency ?? 0) + (ctx.outputLatency ?? 0)) * 1000 })
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return this.ctx
  }

  get currentTime(): number {
    return this.context().currentTime
  }

  /** Converts an AudioContext time to the performance.now() clock MIDI events use, in ms. */
  toPerformanceTime(contextTime: number): number {
    const ctx = this.context()
    const stamp = ctx.getOutputTimestamp()
    if (stamp.contextTime === undefined || stamp.performanceTime === undefined) {
      return performance.now() + (contextTime - ctx.currentTime) * 1000
    }
    return stamp.performanceTime + (contextTime - stamp.contextTime) * 1000
  }

  /** How long after scheduling a sound actually reaches the speakers, in ms. */
  outputLatencyMs(): number {
    const ctx = this.context()
    return ((ctx.baseLatency ?? 0) + (ctx.outputLatency ?? 0)) * 1000
  }

  setVolume(volume: number, metronome: number): void {
    this.context()
    if (this.instBus) this.instBus.gain.value = volume
    this.clickVolume = metronome
    if (this.clickBus) this.clickBus.gain.value = this.clickMuted ? 0 : metronome
  }

  /** Silences the metronome at once, including a count-in already scheduled; the beats still run. */
  setClickMuted(muted: boolean): void {
    this.context()
    this.clickMuted = muted
    if (this.clickBus) this.clickBus.gain.value = muted ? 0 : this.clickVolume
  }

  /** Turns an instrument's expressive mode on or off: notes struck while it is on follow the vibrato. */
  setExpressive(on: boolean): void {
    this.expressive = on
    if (!on) this.setVibrato(0)
  }

  /** The vibrato depth, 0 to 1, up to a third of a semitone either side. Only voices started in expressive mode move. */
  setVibrato(depth: number): void {
    this.context()
    if (this.vibrato) this.vibrato.gain.value = this.expressive ? Math.min(Math.max(depth, 0), 1) * 35 : 0
  }

  /** Sets the room and where the microphone stands in it. A dry room sends nothing to the reverb. */
  setStudio(roomId: string, micId: string): void {
    const ctx = this.context()
    const room = roomById(roomId)
    const mic = micById(micId)
    if (!this.tone || !this.dry || !this.wet || !this.room) return
    if (room.id !== this.roomId) {
      this.roomId = room.id
      this.room.buffer = room.seconds > 0 ? impulse(ctx, room.seconds, room.decay) : null
    }
    this.tone.frequency.value = mic.brightness
    this.dry.gain.value = mic.dry
    this.wet.gain.value = room.seconds > 0 ? room.wet * mic.wetScale : 0
  }

  private filmSources: AudioBufferSourceNode[] = []

  /**
   * Plays several instruments together, each with its own notes (the film's reels). The sounds go through the
   * studio room like everything else. Returns the length in seconds and a function that stops it.
   */
  async playSounds(
    sounds: FilmSound[],
    opts: { keep?: boolean; at?: number } = {},
  ): Promise<{ seconds: number; stop: () => void }> {
    const ctx = this.context()
    const dest = this.instBus
    const defs = sounds.map((s) => instrumentById(s.instrument))
    await Promise.all(defs.map((d) => this.ensureLoaded(d)))
    if (!opts.keep) this.stopSounds()
    if (!dest) return { seconds: 0, stop: () => {} }
    const t0 = opts.at ?? ctx.currentTime + 0.15
    let seconds = 0
    const send = roomById(this.roomId).seconds === 0 ? this.hall(ctx) : undefined
    sounds.forEach((s, i) => {
      const def = defs[i] as InstrumentDef
      const strip = mixStrip(ctx, dest, s, send)
      for (const n of s.notes) {
        const source = scheduleNote(ctx, strip, def, this.loaded, n, t0 + n.start, n.dur)
        if (source) this.filmSources.push(source)
        seconds = Math.max(seconds, n.start + n.dur + def.release)
      }
    })
    return { seconds, stop: () => this.stopSounds() }
  }

  /** The film mix's hall: a send that any sound can feed, built the first time it is wanted. */
  private hall(ctx: AudioContext): GainNode {
    if (!this.filmSend) {
      const send = ctx.createGain()
      const verb = ctx.createConvolver()
      verb.buffer = hallImpulse(ctx, 2.6)
      const wet = ctx.createGain()
      wet.gain.value = 0.22
      send
        .connect(verb)
        .connect(wet)
        .connect(this.master as AudioNode)
      this.filmSend = send
    }
    return this.filmSend
  }

  /** Loads instruments ahead of time, so the first note of a part is not late. */
  preload(ids: string[]): void {
    for (const id of ids) void this.ensureLoaded(instrumentById(id)).catch(() => {})
  }

  stopSounds(): void {
    const t = this.ctx?.currentTime ?? 0
    for (const source of this.filmSources) {
      try {
        source.stop(t + 0.05)
      } catch {
        // Already stopped.
      }
    }
    this.filmSources = []
  }

  /** The sounds as a stereo WAV file, rendered faster than real time, without the room (the dry instruments). */
  async renderSounds(sounds: FilmSound[], sampleRate = 44100): Promise<Uint8Array> {
    const defs = sounds.map((s) => instrumentById(s.instrument))
    await Promise.all(defs.map((d) => this.ensureLoaded(d)))
    const tail = 2.5
    const length = Math.max(0, ...sounds.flatMap((s) => s.notes.map((n) => n.start + n.dur))) + tail
    const offline = new OfflineAudioContext(2, Math.ceil(length * sampleRate), sampleRate)
    const bus = offline.createGain()
    bus.gain.value = this.instBus?.gain.value ?? 0.8
    bus.connect(offline.destination)
    sounds.forEach((s, i) => {
      const strip = mixStrip(offline, bus, s)
      for (const n of s.notes)
        scheduleNote(offline, strip, defs[i] as InstrumentDef, this.loaded, n, n.start, n.dur)
    })
    const rendered = await offline.startRendering()
    return encodeWav([rendered.getChannelData(0), rendered.getChannelData(1)], sampleRate)
  }

  /** A short sound for a reward or interface moment, on its own quiet bus: a few soft bell notes. */
  playUi(notes: { midi: number; at: number; length?: number }[]): void {
    const ctx = this.context()
    if (!this.uiBus) return
    const t0 = ctx.currentTime + 0.02
    for (const n of notes) {
      const freq = 440 * 2 ** ((n.midi - 69) / 12)
      const length = n.length ?? 0.7
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, t0 + n.at)
      gain.gain.linearRampToValueAtTime(0.5, t0 + n.at + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + n.at + length)
      gain.connect(this.uiBus)
      // A sine with a quiet octave above it reads as a small bell.
      for (const [mult, level] of [
        [1, 1],
        [2, 0.25],
      ] as const) {
        const osc = ctx.createOscillator()
        const part = ctx.createGain()
        part.gain.value = level
        osc.frequency.value = freq * mult
        osc.connect(part).connect(gain)
        osc.start(t0 + n.at)
        osc.stop(t0 + n.at + length + 0.05)
      }
    }
  }

  private loadBuffer(path: string): Promise<AudioBuffer> {
    let pending = this.bufferCache.get(path)
    if (!pending) {
      pending = fetch(SAMPLE_URL + path)
        .then((res) => {
          if (!res.ok) throw new Error(`Sample missing: ${path}`)
          return res.arrayBuffer()
        })
        .then((data) => this.context().decodeAudioData(data))
      pending.catch(() => this.bufferCache.delete(path))
      this.bufferCache.set(path, pending)
    }
    return pending
  }

  /** Loads an instrument's samples (once) without switching to it. */
  private async ensureLoaded(def: InstrumentDef): Promise<void> {
    const folders = [...new Set(def.zones.map((z) => z.folder))]
    await Promise.all(
      folders.map(async (folder) => {
        if (this.loaded.has(folder)) return
        const refs = samplesFor(folder)
        const samples = await Promise.all(
          refs.map(async (r) => ({ ...r, buffer: await this.loadBuffer(r.path) })),
        )
        this.loaded.set(folder, samples)
      }),
    )
  }

  /**
   * Loads (once) and switches to an instrument. Notes keep playing on the old one until it is ready. If the new one
   * cannot be loaded, the old one stays; if there was none, the piano is loaded so the keyboard is never silent.
   */
  async setInstrument(id: string, fallback = false): Promise<void> {
    const def = instrumentById(id)
    const token = ++this.loadToken
    useAudio.setState({ loading: true, error: undefined })
    try {
      await this.ensureLoaded(def)
      if (token !== this.loadToken) return
      this.def = def
      useAudio.setState(
        fallback
          ? { instrumentId: def.id, loading: false }
          : { instrumentId: def.id, loading: false, failed: undefined },
      )
    } catch (err) {
      if (token !== this.loadToken) return
      useAudio.setState({
        loading: false,
        error: err instanceof Error ? err.message : 'The instrument could not be loaded.',
        ...(fallback ? {} : { failed: id }),
      })
      const usable = this.def.zones.every((z) => this.loaded.has(z.folder))
      if (!fallback && !usable && id !== 'piano') await this.setInstrument('piano', true)
    }
  }

  /** Moves everything played on the keyboard up or down by this many semitones (a multiple of 12). */
  setTranspose(semitones: number): void {
    this.transpose = semitones
  }

  noteOn(key: number, velocity: number, when?: number): void {
    const ctx = this.context()
    if (!this.instBus) return
    // `key` is the key pressed (voices are kept under it); `midi` is the pitch heard.
    const midi = Math.max(0, Math.min(127, key + this.transpose))
    const zone = zoneFor(this.def, midi)
    const sample = nearestSample(this.loaded.get(zone.folder) ?? [], midi)
    if (!sample) return
    const t = when ?? ctx.currentTime

    // Re-striking a key that is still ringing: let the old voice go quickly.
    this.release(key, t, 0.03)
    this.sustained.delete(key)

    const source = ctx.createBufferSource()
    source.buffer = sample.buffer
    source.playbackRate.value = 2 ** ((midi - sample.midi) / 12)
    if (this.expressive && this.vibrato) this.vibrato.connect(source.detune)

    const gain = ctx.createGain()
    const level = this.def.gain * velocityGain(velocity)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(level, t + this.def.attack)

    let node: AudioNode = source
    if (this.def.velocityFilter) {
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1500 + (velocity / 127) ** 2 * 16000
      source.connect(filter)
      node = filter
    }
    node.connect(gain).connect(this.instBus)
    source.start(t)
    source.onended = () => {
      gain.disconnect()
      const list = this.voices.get(key)
      if (list)
        this.voices.set(
          key,
          list.filter((v) => v.source !== source),
        )
    }
    this.voices.set(key, [...(this.voices.get(key) ?? []), { source, gain }])
  }

  noteOff(midi: number, when?: number): void {
    if (this.sustainOn) {
      this.sustained.add(midi)
      return
    }
    this.release(midi, when ?? this.context().currentTime, this.def.release)
  }

  setSustain(on: boolean): void {
    this.sustainOn = on
    if (!on) {
      const t = this.context().currentTime
      for (const midi of this.sustained) this.release(midi, t, this.def.release)
      this.sustained.clear()
    }
  }

  allNotesOff(): void {
    const t = this.context().currentTime
    for (const midi of this.voices.keys()) this.release(midi, t, 0.05)
    this.sustained.clear()
  }

  private release(midi: number, t: number, seconds: number): void {
    const list = this.voices.get(midi)
    if (!list?.length) return
    for (const v of list) {
      v.gain.gain.cancelAndHoldAtTime(t)
      v.gain.gain.setTargetAtTime(0, t, seconds / 3)
      v.source.stop(t + seconds * 2)
    }
    this.voices.set(midi, [])
  }

  /** Plays notes together for a moment, e.g. "Hear it" on a chord diagram. */
  playChord(notes: number[], seconds = 1.6, velocity = 90): void {
    const t = this.context().currentTime + 0.02
    for (const n of notes) this.noteOn(n, velocity, t)
    for (const n of notes) this.release(n, t + seconds, this.def.release)
  }

  /** Plays a passage: each event starts `start` seconds from now and lasts `dur` seconds. */
  playPassage(events: { midi: number; start: number; dur: number; velocity?: number }[]): void {
    const t0 = this.context().currentTime + 0.05
    for (const e of [...events].sort((a, b) => a.start - b.start)) {
      this.noteOn(e.midi, e.velocity ?? 85, t0 + e.start)
      this.release(e.midi, t0 + e.start + e.dur, this.def.release)
    }
  }

  /** A metronome click at an exact AudioContext time. Returns a function that cancels it. */
  click(time: number, accent = false): () => void {
    const ctx = this.context()
    if (!this.clickBus) return () => {}
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = accent ? 1760 : 1320
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(accent ? 0.9 : 0.6, time + 0.001)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05)
    osc.connect(gain).connect(this.clickBus)
    osc.start(time)
    osc.stop(time + 0.06)
    return () => gain.disconnect()
  }
}

export const audio = new AudioEngine()
