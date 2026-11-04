/**
 * Measuring rendered sound: how loud it seems, how bright it is, and how sharp its attacks are. Used to balance instruments
 * against each other and to find what stands out in a mix, by numbers rather than by guessing.
 */

/** A 16-bit PCM WAV file as one array of samples for each channel. */
export function decodeWav(bytes: Uint8Array): { channels: Float32Array[]; rate: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const count = view.getUint16(22, true)
  const rate = view.getUint32(24, true)
  const frames = (bytes.byteLength - 44) / (count * 2)
  const channels = Array.from({ length: count }, () => new Float32Array(frames))
  let at = 44
  for (let i = 0; i < frames; i++)
    for (const c of channels) {
      c[i] = view.getInt16(at, true) / 0x8000
      at += 2
    }
  return { channels, rate }
}

/** In-place radix-2 FFT. */
function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) {
      ;[re[i], re[j]] = [re[j] as number, re[i] as number]
      ;[im[i], im[j]] = [im[j] as number, im[i] as number]
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const angle = (-2 * Math.PI) / len
    const [wr, wi] = [Math.cos(angle), Math.sin(angle)]
    for (let i = 0; i < n; i += len) {
      let [cr, ci] = [1, 0]
      for (let k = 0; k < len / 2; k++) {
        const [a, b] = [i + k, i + k + len / 2]
        const tr = (re[b] as number) * cr - (im[b] as number) * ci
        const ti = (re[b] as number) * ci + (im[b] as number) * cr
        re[b] = (re[a] as number) - tr
        im[b] = (im[a] as number) - ti
        re[a] = (re[a] as number) + tr
        im[a] = (im[a] as number) + ti
        ;[cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr]
      }
    }
  }
}

/** The A-weighting of a frequency as a power ratio: the ear's sensitivity, low for deep bass, highest around 2 to 4 kHz. */
export function aWeight(f: number): number {
  const f2 = f * f
  const num = 12194 ** 2 * f2 * f2
  const den = (f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)
  return (num / den) ** 2 * 10 ** (2 / 10)
}

export interface Measure {
  /** The highest sample, in dB below full scale (0 is the loudest a file can be). */
  peakDb: number
  /** Loudness while sounding, A-weighted, in dB: how loud it seems rather than how big the numbers are. */
  loudDb: number
  /** The centre of the spectrum in Hz while sounding: high means bright and thin. */
  centroid: number
  /** How abruptly the top of the spectrum (above 4 kHz) jumps from one 10 ms slice to the next, in dB: attacks and clicks. */
  sharpDb: number
  /** Seconds that sounded (above 40 dB below the loudest moment). */
  active: number
}

const db = (x: number) => 10 * Math.log10(Math.max(x, 1e-20))

/** Numbers for a rendered sound (mixed down to one channel). */
export function measure(channels: Float32Array[], rate: number): Measure {
  const n = channels[0]?.length ?? 0
  const mono = new Float32Array(n)
  for (const c of channels)
    for (let i = 0; i < n; i++) mono[i] = (mono[i] as number) + (c[i] as number) / channels.length
  let peak = 0
  for (const v of mono) peak = Math.max(peak, Math.abs(v))

  const size = 4096
  const hop = 2048
  const win = Float64Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size))
  const weights = Float64Array.from({ length: size / 2 }, (_, k) => aWeight((k * rate) / size))
  const frames: { power: number; centroidNum: number; spectrum: number }[] = []
  for (let at = 0; at + size <= n; at += hop) {
    const re = new Float64Array(size)
    const im = new Float64Array(size)
    for (let i = 0; i < size; i++) re[i] = (mono[at + i] as number) * (win[i] as number)
    fft(re, im)
    let power = 0
    let num = 0
    let total = 0
    for (let k = 1; k < size / 2; k++) {
      const p = (re[k] as number) ** 2 + (im[k] as number) ** 2
      power += p * (weights[k] as number)
      num += p * ((k * rate) / size)
      total += p
    }
    frames.push({ power, centroidNum: num, spectrum: total })
  }
  const loudest = Math.max(...frames.map((f) => f.power), 1e-20)
  const live = frames.filter((f) => f.power > loudest * 1e-4)
  const meanPower = live.reduce((s, f) => s + f.power, 0) / Math.max(live.length, 1)
  const centroid =
    live.reduce((s, f) => s + f.centroidNum, 0) /
    Math.max(
      live.reduce((s, f) => s + f.spectrum, 0),
      1e-20,
    )

  // Attack sharpness: the energy above 4 kHz in 10 ms slices, and its biggest jumps.
  const slice = Math.round(rate * 0.01)
  const hf: number[] = []
  const hp = new Float64Array(n)
  // A simple high-pass (about 4 kHz) by differencing twice: enough to tell a click from a note.
  for (let i = 2; i < n; i++)
    hp[i] = (mono[i] as number) - 2 * (mono[i - 1] as number) + (mono[i - 2] as number)
  for (let at = 0; at + slice <= n; at += slice) {
    let e = 0
    for (let i = 0; i < slice; i++) e += (hp[at + i] as number) ** 2
    hf.push(e / slice)
  }
  // Only jumps from sound to a sharper sound count; the very first note starting out of silence is not a click.
  const floor = 1e-14
  let sharp = 0
  for (let i = 1; i < hf.length; i++)
    if ((hf[i - 1] as number) > floor * 100)
      sharp = Math.max(sharp, db((hf[i] as number) + floor) - db((hf[i - 1] as number) + floor))

  return {
    peakDb: db(peak * peak),
    loudDb: db(meanPower / (size * size)),
    centroid,
    sharpDb: sharp,
    active: (live.length * hop) / rate,
  }
}
