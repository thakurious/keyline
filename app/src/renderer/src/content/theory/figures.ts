import { type Chord, chordSymbol, inversionCount, parseChordSymbol, voiceClose } from '@/engine/theory/chord'
import { keyName, keyScale, parseKey } from '@/engine/theory/key'
import { midiAtOrAbove, noteText, parseNote } from '@/engine/theory/note'
import { parseNumeral } from '@/engine/theory/numeral'
import { SCALE_LABEL, type ScaleName, scaleDegrees } from '@/engine/theory/scale'
import type { NoteRole } from '@/lib/music'
import type { FigureSpec } from './types'

export interface FigureNote {
  midi: number
  role: NoteRole
  label: string
}

/** One thing to show on the keyboard: a chord, or every note of a scale. */
export interface FigureStep {
  label: string
  sub?: string
  notes: FigureNote[]
  /** Chords sound together; scales and note sets are played one note at a time. */
  together: boolean
}

export interface FigureView {
  title: string
  subtitle?: string
  steps: FigureStep[]
  low: number
  high: number
}

function chordStep(chord: Chord, inversion: number, floor: number, label: string, sub?: string): FigureStep {
  const notes: FigureNote[] = voiceClose(chord, inversion, floor).map((n) => ({
    midi: n.midi,
    role: n.role,
    label: n.label,
  }))
  if (chord.bass)
    notes.unshift({ midi: midiAtOrAbove(chord.bass, floor - 12), role: 'root', label: noteText(chord.bass) })
  return { label, sub, notes, together: true }
}

/**
 * Voices each chord of a progression close to the one before, so the figure moves the way a keyboard player's hand
 * would. Tries every inversion and keeps the one with the least total movement.
 */
function voiceLed(chords: Chord[]): number[][] {
  const out: number[][] = []
  for (const chord of chords) {
    const previous = out.at(-1)
    const options = [0, 1, 2, 3].flatMap((inv) =>
      [52, 55, 58].map((floor) =>
        voiceClose(chord, inv % (inversionCount(chord.quality) + 1), floor).map((n) => n.midi),
      ),
    )
    if (!previous) {
      out.push(voiceClose(chord, 0, 55).map((n) => n.midi))
      continue
    }
    const centre = previous.reduce((a, b) => a + b, 0) / previous.length
    const best = options.reduce((a, b) => {
      const score = (v: number[]) => Math.abs(v.reduce((x, y) => x + y, 0) / v.length - centre)
      return score(b) < score(a) ? b : a
    })
    out.push(best)
  }
  return out
}

function bounds(steps: FigureStep[]): { low: number; high: number } {
  const all = steps.flatMap((s) => s.notes.map((n) => n.midi))
  const low = Math.floor(Math.min(...all) / 12) * 12
  return { low, high: Math.max(low + 24, Math.ceil((Math.max(...all) + 1) / 12) * 12) }
}

/** Turns a figure spec into notes on a keyboard. Throws if the spec doesn't make sense. */
export function figureView(spec: FigureSpec): FigureView {
  if ('chord' in spec) {
    const chord = parseChordSymbol(spec.chord)
    if (!chord) throw new Error(`Not a chord symbol: ${spec.chord}`)
    const inversion = spec.inversion ?? 0
    const step = chordStep(chord, inversion, 60, chordSymbol(chord))
    return { title: chordSymbol(chord), steps: [step], ...bounds([step]) }
  }
  if ('scale' in spec) {
    const key = parseKey(spec.scale)
    const name = (spec.scaleName ?? keyScale(key)) as ScaleName
    const degrees = scaleDegrees(key.tonic, name)
    const start = midiAtOrAbove(key.tonic, 60)
    let previous = start - 1
    const notes: FigureNote[] = degrees.map((d) => {
      const midi = midiAtOrAbove(d.note, previous + 1)
      previous = midi
      return { midi, role: d.degree === 1 ? 'root' : 'melody', label: String(d.degree) }
    })
    notes.push({ midi: start + 12, role: 'root', label: '1' })
    const step: FigureStep = { label: noteText(key.tonic), notes, together: false }
    return {
      title: spec.scaleName ? `${noteText(key.tonic)} ${SCALE_LABEL[name]}` : keyName(key),
      steps: [step],
      ...bounds([step]),
    }
  }
  if ('progression' in spec) {
    const key = parseKey(spec.key)
    const numerals = spec.progression.split('-')
    const chords = numerals.map((n) => parseNumeral(n, key))
    const voicings = voiceLed(chords)
    const steps: FigureStep[] = chords.map((chord, i) => {
      const midis = voicings[i] ?? []
      const voiced = voiceClose(chord, 0, 0)
      const notes: FigureNote[] = midis.map((midi) => {
        const tone = voiced.find((v) => v.midi % 12 === midi % 12)
        return { midi, role: tone?.role ?? 'melody', label: tone?.label ?? '' }
      })
      // A pedal or slash bass sits about an octave below the chord.
      if (chord.bass)
        notes.unshift({
          midi: midiAtOrAbove(chord.bass, Math.min(...midis) - 19),
          role: 'root',
          label: noteText(chord.bass),
        })
      return {
        label: numerals[i]?.replace(/^b/, '♭') ?? '',
        sub: chordSymbol(chord),
        notes,
        together: true,
      }
    })
    return {
      title: numerals.length > 1 ? numerals.join('–').replace(/b/g, '♭') : chordSymbol(chords[0] as Chord),
      subtitle: `in ${keyName(key)}`,
      steps,
      ...bounds(steps),
    }
  }
  if ('notes' in spec) {
    let previous = 59
    const notes: FigureNote[] = spec.notes.map((text) => {
      const note = parseNote(text)
      const midi = midiAtOrAbove(note, previous + 1)
      previous = midi
      return { midi, role: 'melody', label: noteText(note) }
    })
    const step: FigureStep = { label: '', notes, together: Boolean(spec.together) }
    return {
      title: spec.notes.map((n) => noteText(parseNote(n))).join(' '),
      steps: [step],
      ...bounds([step]),
    }
  }
  return { title: 'The circle of fifths', steps: [], low: 48, high: 72 }
}
