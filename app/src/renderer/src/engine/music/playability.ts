import type { FilmNote } from '@shared/progress'
import { type Capability, capabilityOf } from '@/content/instruments/capabilities'

export type ViolationKind = 'range' | 'voices' | 'span' | 'rate' | 'breath' | 'unknown'

export interface Violation {
  kind: ViolationKind
  /** Beat in the part where it happens. */
  at: number
  message: string
}

const EPS = 0.05
const sec = (beats: number, tempo: number) => (beats * 60) / tempo

const byStart = (a: FilmNote, b: FilmNote) => a.start - b.start || a.midi - b.midi

/** The notes sounding at the moment `t` (in beats): started by then and not yet ended. */
function sounding(notes: FilmNote[], t: number): FilmNote[] {
  return notes.filter((n) => n.start <= t + 1e-9 && n.start + n.dur > t + EPS)
}

/** The beats at which something starts, each once. */
const starts = (notes: FilmNote[]) => [...new Set(notes.map((n) => n.start))].sort((a, b) => a - b)

/**
 * Everything in `notes` that `instrument` cannot play at `tempo` (beats per minute). Empty means the part is playable.
 * An instrument with no capability record is reported, never waved through.
 */
export function check(notes: FilmNote[], instrument: string, tempo: number): Violation[] {
  const cap = capabilityOf(instrument)
  if (!cap) return [{ kind: 'unknown', at: 0, message: `no capability record for ${instrument}` }]
  const out: Violation[] = []
  const [low, high] = cap.range
  for (const n of notes)
    if (n.midi < low || n.midi > high)
      out.push({ kind: 'range', at: n.start, message: `note ${n.midi} is outside ${low} to ${high}` })

  for (const t of starts(notes)) {
    const now = sounding(notes, t)
    if (now.length > cap.voices)
      out.push({ kind: 'voices', at: t, message: `${now.length} notes at once, at most ${cap.voices}` })
    if (now.length > 1) {
      const spread = Math.max(...now.map((n) => n.midi)) - Math.min(...now.map((n) => n.midi))
      if (spread > cap.span)
        out.push({
          kind: 'span',
          at: t,
          message: `${spread} semitones between the outer notes, at most ${cap.span}`,
        })
    }
  }

  // Speed: separate attacks in any one second. Notes that start together are one attack for a chordal instrument.
  const attacks = cap.voices > 1 ? starts(notes) : [...notes].sort(byStart).map((n) => n.start)
  for (const [i, t] of attacks.entries()) {
    let count = 1
    for (let j = i + 1; j < attacks.length && sec((attacks[j] as number) - t, tempo) < 1 - 1e-9; j++) count++
    if (count > cap.rate) {
      out.push({ kind: 'rate', at: t, message: `${count} notes in a second, at most ${cap.rate}` })
      break
    }
  }

  if (cap.breath && isSingleLine(notes)) out.push(...breathViolations(notes, cap, tempo))
  return out
}

/** One note at a time throughout: a line one player carries. */
function isSingleLine(notes: FilmNote[]): boolean {
  const sorted = [...notes].sort(byStart)
  return sorted.every(
    (n, i) => i === 0 || n.start >= (sorted[i - 1] as FilmNote).start + (sorted[i - 1] as FilmNote).dur - EPS,
  )
}

function breathViolations(notes: FilmNote[], cap: Capability, tempo: number): Violation[] {
  const { max, rest } = cap.breath as NonNullable<Capability['breath']>
  const sorted = [...notes].sort(byStart)
  const out: Violation[] = []
  let runStart = sorted[0]?.start ?? 0
  let end = runStart
  for (const n of sorted) {
    if (sec(n.start - end, tempo) >= rest) {
      runStart = n.start
    } else if (sec(n.start + n.dur - runStart, tempo) > max && !out.some((v) => v.at === runStart)) {
      out.push({ kind: 'breath', at: runStart, message: `${max} seconds without a rest of ${rest} s` })
    }
    end = Math.max(end, n.start + n.dur)
  }
  return out
}

export interface Repair {
  notes: FilmNote[]
  /** What was changed, in words, for the log and for tests. */
  changes: string[]
}

/** The nearest note a whole number of octaves away that lies in the range, or undefined if the range is under an octave wide. */
function fold(midi: number, [low, high]: [number, number]): number | undefined {
  for (let d = 0; d <= 12 * 8; d += 12) {
    if (midi + d >= low && midi + d <= high) return midi + d
    if (midi - d >= low && midi - d <= high) return midi - d
  }
  return undefined
}

/**
 * Makes a part playable by changing as little as it can: out-of-range notes move by an octave, chords are thinned to the notes
 * the instrument can play together (outer notes kept), runs too fast lose their weakest notes, and a long line gets a breath.
 * Never adds notes. What it changed is returned, so a generator that needs a lot of repair can be fixed at its source.
 */
export function repair(notes: FilmNote[], instrument: string, tempo: number): Repair {
  const cap = capabilityOf(instrument)
  const changes: string[] = []
  if (!cap) return { notes, changes }
  let out = notes.map((n) => ({ ...n }))

  out = out.flatMap((n) => {
    const f = fold(n.midi, cap.range)
    if (f === n.midi) return [n]
    if (f === undefined) {
      changes.push(`dropped note ${n.midi}: no octave fits ${cap.range.join(' to ')}`)
      return []
    }
    changes.push(`moved note ${n.midi} to ${f}`)
    return [{ ...n, midi: f }]
  })

  // Too many at once, or too wide: drop from the middle of the chord first, then the top, keeping the bass and the tune.
  for (const t of starts(out)) {
    for (;;) {
      const now = sounding(out, t).sort((a, b) => a.midi - b.midi)
      const wide = now.length > 1 && (now.at(-1) as FilmNote).midi - (now[0] as FilmNote).midi > cap.span
      if (now.length <= cap.voices && !wide) break
      const drop =
        now.length > cap.voices && now.length > 2 ? now[Math.floor(now.length / 2)] : now.at(wide ? -1 : -1)
      if (!drop) break
      out = out.filter((n) => n !== drop)
      changes.push(`dropped note ${drop.midi} at beat ${t}: ${wide ? 'too wide' : 'too many at once'}`)
    }
  }

  // Too fast: drop the quietest note among those starting in the crowded second.
  for (let guard = 0; guard < 400; guard++) {
    const attacks = [...out].sort(byStart)
    const at = attacks.findIndex((n, i) => {
      let count = 1
      for (
        let j = i + 1;
        j < attacks.length && sec((attacks[j] as FilmNote).start - n.start, tempo) < 1 - 1e-9;
        j++
      )
        count++
      return count > cap.rate
    })
    if (at < 0) break
    const window = attacks.slice(at, at + cap.rate + 1)
    const weakest = window.slice(1, -1).sort((a, b) => a.velocity - b.velocity)[0] ?? window[1]
    if (!weakest) break
    out = out.filter((n) => n !== weakest)
    changes.push(`dropped note ${weakest.midi} at beat ${weakest.start}: too fast`)
  }

  // No breath: cut the note that crosses the limit short enough to leave the rest, and look again, since each cut starts a new run.
  if (cap.breath && isSingleLine(out)) {
    const { max, rest } = cap.breath
    for (let guard = 0; guard < 100; guard++) {
      const v = breathViolations(out, cap, tempo)[0]
      if (!v) break
      // The rest goes after the last note that still fits inside the limit; if even the first is too long, it is shortened.
      const run = [...out].sort(byStart).filter((n) => n.start >= v.at)
      const fits = run.filter((n) => sec(n.start + n.dur - v.at, tempo) <= max)
      // A player breathes at the end of a phrase: in the later part of the allowed stretch, prefer a long note that ends on a bar line.
      const late = fits.filter((n) => sec(n.start + n.dur - v.at, tempo) >= max * 0.4)
      const suit = (n: FilmNote) =>
        n.dur + ((n.start + n.dur) % 4 < 0.25 ? 3 : (n.start + n.dur) % 2 < 0.25 ? 1 : 0)
      const cutAt =
        [...(late.length ? late : fits)].sort((a, b) => suit(b) - suit(a) || b.start - a.start)[0] ?? run[0]
      if (!cutAt) break
      const restBeats = (rest * tempo) / 60
      cutAt.dur = Math.max(0.1, cutAt.dur - restBeats - EPS)
      // In a run of short notes the note cannot give up enough: the player simply does not play what falls in the rest.
      const gapFrom = cutAt.start + cutAt.dur
      const before = out.length
      out = out.filter(
        (n) => n === cutAt || n.start < gapFrom - 1e-9 || n.start >= gapFrom + restBeats - 1e-9,
      )
      changes.push(
        `took a breath after beat ${cutAt.start}${before > out.length ? `, leaving out ${before - out.length} notes` : ''}`,
      )
    }
  }
  return { notes: out, changes }
}
