import type { FilmNote } from '@shared/progress'
import { RANGES } from '@/audio/ranges'
import type { ChordEvent, Piece } from './score'
import { isChordTone } from './theory'

/** The chord sounding at a moment. */
export function chordAtTime(chords: ChordEvent[], t: number): ChordEvent {
  return (chords.find((c) => c.start <= t + 1e-9 && c.start + c.dur > t + 1e-9) ??
    chords.at(-1)) as ChordEvent
}

const part = (piece: Piece, id: string) => piece.parts.find((p) => p.id === id)

/**
 * Where the tune and the bass would move in parallel fifths, puts the bass of the second bar on the third of its chord (a
 * first inversion), as an arranger would. Changes the bass notes in place.
 */
export function repairParallels(piece: Piece): void {
  const theme = part(piece, 'theme')?.notes
  const bass = part(piece, 'bass')?.notes
  if (!theme || !bass) return
  const per = piece.beatsPerBar
  const down = (notes: FilmNote[], bar: number) => notes.find((n) => n.start === bar * per)
  for (let bar = 1; bar < piece.bars; bar++) {
    const [b0, b1, t0, t1] = [down(bass, bar - 1), down(bass, bar), down(theme, bar - 1), down(theme, bar)]
    if (!b0 || !b1 || !t0 || !t1) continue
    const fifth = (b: FilmNote, t: FilmNote) => (((t.midi - b.midi) % 12) + 12) % 12 === 7
    if (
      !(
        fifth(b0, t0) &&
        fifth(b1, t1) &&
        b0.midi !== b1.midi &&
        Math.sign(b1.midi - b0.midi) === Math.sign(t1.midi - t0.midi)
      )
    )
      continue
    const ev = chordAtTime(piece.chords, bar * per)
    const third =
      (ev.tonic + ev.chord.root + (ev.chord.triad === 'maj' || ev.chord.triad === 'aug' ? 4 : 3)) % 12
    b1.midi = 36 + ((((third - 36) % 12) + 12) % 12)
  }
}

/** What is wrong with a piece, in words. The engine writes a piece again until this list is empty. */
export function issues(piece: Piece): string[] {
  const out: string[] = []
  const themePart = part(piece, 'theme')
  if (!themePart) return ['no theme']
  const tune = [...themePart.notes].sort((a, b) => a.start - b.start)
  const per = piece.beatsPerBar
  let strong = 0
  let strongHits = 0
  let repeats = 0
  for (const [i, n] of tune.entries()) {
    const ev = chordAtTime(piece.chords, n.start)
    if (n.start % 2 === 0) {
      strong++
      if (isChordTone(n.midi, ev.chord, ev.tonic)) strongHits++
    }
    const prev = tune[i - 1]
    const sameKey = prev ? chordAtTime(piece.chords, prev.start).tonic === ev.tonic : false
    if (prev && sameKey && Math.abs(n.midi - prev.midi) > 12) out.push('a leap wider than an octave')
    if (prev && prev.midi === n.midi && tune[i - 2]?.midi === n.midi && tune[i - 3]?.midi === n.midi)
      repeats++
  }
  if (strong && strongHits / strong < 0.85) out.push('too few chord tones on the strong beats')
  if (repeats) out.push('a note repeated four times')
  const last = tune.at(-1)
  const lastEv = last && chordAtTime(piece.chords, last.start)
  if (last && lastEv && !isChordTone(last.midi, lastEv.chord, lastEv.tonic))
    out.push('the tune does not land on the chord')
  const [low, high] = RANGES[themePart.instrument]?.full ?? [48, 108]
  if (tune.some((n) => n.midi < low || n.midi > high)) out.push('the tune is out of its instrument’s range')

  // Parallel fifths between the tune and the bass on consecutive bars. Parallel octaves are doubling, which an orchestra does constantly.
  const bass = part(piece, 'bass')?.notes ?? []
  const bassAt = (bar: number) => bass.find((n) => Math.floor(n.start / per) === bar && n.start % per === 0)
  const tuneAt = (bar: number) => tune.find((n) => n.start === bar * per)
  let parallels = 0
  for (let bar = 1; bar < piece.bars; bar++) {
    const [b0, b1, t0, t1] = [bassAt(bar - 1), bassAt(bar), tuneAt(bar - 1), tuneAt(bar)]
    if (!b0 || !b1 || !t0 || !t1) continue
    const i0 = (((t0.midi - b0.midi) % 12) + 12) % 12
    const i1 = (((t1.midi - b1.midi) % 12) + 12) % 12
    if (
      i0 === i1 &&
      i0 === 7 &&
      b0.midi !== b1.midi &&
      Math.sign(b1.midi - b0.midi) === Math.sign(t1.midi - t0.midi)
    )
      parallels++
  }
  if (parallels > 1) out.push('parallel fifths with the bass')
  return out
}
