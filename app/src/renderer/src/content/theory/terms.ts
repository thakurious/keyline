import type { KeyState } from '@/components/music/Keyboard'
import {
  type Chord,
  chordName,
  chordSymbol,
  parseChordSymbol,
  type Quality,
  voiceClose,
} from '@/engine/theory/chord'
import { parseKey } from '@/engine/theory/key'
import { midiAtOrAbove, type Note, noteText } from '@/engine/theory/note'
import { parseNumeral } from '@/engine/theory/numeral'
import { figureView } from './figures'
import { GLOSSARY, type GlossaryEntry, glossaryEntry } from './glossary'

/** Everything a TheoryTerm pop-up shows. */
export interface TermInfo {
  term: string
  reads?: string
  text: string[]
  keys?: Partial<Record<number, KeyState>>
  low?: number
  high?: number
  chapter?: string
  deep?: string
  /** The glossary entry it comes from, for "see in glossary". */
  entry?: GlossaryEntry
}

/** Which glossary entry explains each chord quality. */
const QUALITY_ENTRY: Record<Quality, string> = {
  major: 'major',
  minor: 'minor',
  dim: 'dim',
  aug: 'aug',
  sus2: 'sus4',
  sus4: 'sus4',
  power: 'power',
  maj7: 'maj7',
  m7: 'm7',
  dom7: 'dom7',
  m7b5: 'half-diminished',
  dim7: 'dim7',
  mMaj7: 'minor-major-seventh',
  '7sus4': 'sus4',
  add9: 'add9',
  madd9: 'add9',
  six: 'six',
  m6: 'six',
  maj9: 'ninth',
  dom9: 'ninth',
  m9: 'ninth',
  dom11: 'eleventh',
  m11: 'eleventh',
  maj13: 'thirteenth',
  dom13: 'thirteenth',
  m13: 'thirteenth',
  dom7b9: 'altered',
  dom7s9: 'altered',
  dom7s5: 'altered',
  dom7b5: 'altered',
  quartal3: 'quartal',
  quartal4: 'quartal',
  polyWhole: 'polychord',
  polyFlat7: 'polychord',
  polyTritone: 'polychord',
  it6: 'augmented-sixth',
  fr6: 'augmented-sixth',
  ger6: 'augmented-sixth',
}

const SPOKEN_QUALITY: Record<Quality, string> = {
  major: 'major',
  minor: 'minor',
  dim: 'diminished',
  aug: 'augmented',
  sus2: 'sus two',
  sus4: 'sus four',
  power: 'five',
  maj7: 'major seven',
  m7: 'minor seven',
  dom7: 'seven',
  m7b5: 'minor seven flat five',
  dim7: 'diminished seven',
  mMaj7: 'minor major seven',
  '7sus4': 'seven sus four',
  add9: 'add nine',
  madd9: 'minor add nine',
  six: 'six',
  m6: 'minor six',
  maj9: 'major nine',
  dom9: 'nine',
  m9: 'minor nine',
  dom11: 'eleven',
  m11: 'minor eleven',
  maj13: 'major thirteen',
  dom13: 'thirteen',
  m13: 'minor thirteen',
  dom7b9: 'seven flat nine',
  dom7s9: 'seven sharp nine',
  dom7s5: 'seven sharp five',
  dom7b5: 'seven flat five',
  quartal3: 'quartal',
  quartal4: 'quartal four',
  polyWhole: 'polychord',
  polyFlat7: 'polychord',
  polyTritone: 'polychord',
  it6: 'Italian sixth',
  fr6: 'French sixth',
  ger6: 'German sixth',
}

const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh']

function spoken(note: Note): string {
  const acc = { [-2]: ' double flat', [-1]: ' flat', 0: '', 1: ' sharp', 2: ' double sharp' }[note.acc] ?? ''
  return `${note.letter}${acc}`
}

function list(items: string[]): string {
  return items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
}

/** A chord drawn on a small keyboard, from middle C up. */
function chordKeys(chord: Chord): Pick<TermInfo, 'keys' | 'low' | 'high'> {
  const voiced = voiceClose(chord, 0, 60)
  const keys: Partial<Record<number, KeyState>> = {}
  for (const n of voiced) keys[n.midi] = { role: n.role, label: n.label }
  if (chord.bass) keys[midiAtOrAbove(chord.bass, 48)] = { role: 'root', label: 'B' }
  const top = voiced.at(-1)?.midi ?? 72
  return { keys, low: chord.bass ? 48 : 60, high: Math.max(76, top + 2) }
}

function fromEntry(entry: GlossaryEntry): TermInfo {
  let view: Pick<TermInfo, 'keys' | 'low' | 'high'> = {}
  if (entry.example?.startsWith('scale:')) {
    const [, scale, scaleName] = entry.example.split(':')
    const fig = figureView({ scale: scale ?? 'C', scaleName })
    const step = fig.steps[0]
    if (step) {
      const keys: Partial<Record<number, KeyState>> = {}
      for (const n of step.notes) keys[n.midi] = { role: n.role, label: n.label }
      view = { keys, low: fig.low, high: fig.high }
    }
  } else if (entry.example) {
    const chord = parseChordSymbol(entry.example)
    if (chord) view = chordKeys(chord)
  }
  return {
    term: entry.term,
    reads: entry.reads,
    text: entry.text,
    chapter: entry.chapter,
    deep: entry.deep,
    entry,
    ...view,
  }
}

function fromChord(text: string, chord: Chord): TermInfo {
  const entry = glossaryEntry(QUALITY_ENTRY[chord.quality])
  const notes = voiceClose(chord, 0, 60).map((n) => noteText(n.note))
  const base = { ...chord, bass: undefined }
  const bass = chord.bass ? ` with ${noteText(chord.bass)} in the bass` : ''
  const first = `\`${chordSymbol(chord)}\` is ${/^[AEIOU]/.test(chordName(base).replace(/^[^ ]+ /, '')) ? 'an' : 'a'} ${chordName(base).replace(/^[^ ]+ /, '')} chord on ${noteText(chord.root)}${bass}: ${list(notes)}.`
  return {
    term: text,
    reads: `${spoken(chord.root)} ${SPOKEN_QUALITY[chord.quality]}${chord.bass ? ` over ${spoken(chord.bass)}` : ''}`,
    text: [first, ...(entry?.text.slice(1) ?? [])],
    chapter: entry?.chapter ?? 'cc.8',
    deep: entry?.deep,
    entry,
    ...chordKeys(chord),
  }
}

const NUMERAL_TERM =
  /^([b♭#♯]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°|o|ø|\+)?(maj7|Δ7|7|sus2|sus4|add9|5)?(6|64|65|43|42|2)?$/

const INVERSION_TEXT: Record<string, string> = {
  '6': 'The small 6 means first inversion, with the third in the bass.',
  '64': 'The small 64 means second inversion, with the fifth in the bass.',
  '65': 'The small 65 means a seventh chord in first inversion, with the third in the bass.',
  '43': 'The small 43 means a seventh chord in second inversion, with the fifth in the bass.',
  '42': 'The small 42 means a seventh chord in third inversion, with the seventh in the bass.',
  '2': 'The small 2 means a seventh chord in third inversion, with the seventh in the bass.',
}

function fromNumeral(text: string, m: RegExpExecArray): TermInfo | undefined {
  const [, acc = '', roman = 'I', , , figures] = m
  const degree = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].indexOf(roman.toUpperCase())
  const upper = roman === roman.toUpperCase()
  const core = text.slice(0, figures ? -figures.length : undefined)
  let chord: Chord
  try {
    chord = parseNumeral(core, parseKey('C'))
  } catch {
    return undefined
  }
  const quality = chordName(chord).replace(/^[^ ]+ /, '')
  const lowered = acc === 'b' || acc === '♭'
  const where = `${lowered ? 'the lowered ' : acc ? 'the raised ' : 'the '}${ORDINAL[degree]} note of the key`
  const entry = glossaryEntry('roman-numeral')
  const lines = [
    `\`${text}\` is the ${quality} chord built on ${where}. In C major it is \`${chordSymbol(chord)}\`.`,
    chord.quality === 'power'
      ? 'The 5 means you play only the root and the fifth, with no third, so the chord is neither major nor minor.'
      : upper
        ? 'A capital numeral means the chord is major (or built on a major triad).'
        : 'A lower-case numeral means the chord is minor (or built on a minor triad).',
  ]
  if (lowered)
    lines.push(
      'The flat means it is built a half step lower than the same degree of the major scale. Chords like this are usually borrowed from the minor key.',
    )
  if (figures && INVERSION_TEXT[figures]) lines.push(INVERSION_TEXT[figures] as string)
  return {
    term: text,
    text: lines,
    chapter: lowered ? undefined : 'cc.9',
    deep: lowered ? 'dt.v1-05.11' : entry?.deep,
    entry,
    ...chordKeys(chord),
  }
}

const byKey = new Map<string, GlossaryEntry>()
for (const e of GLOSSARY) {
  for (const name of [e.term, ...(e.also ?? [])]) {
    // Short symbols (m, 7, °) are matched exactly; words are matched regardless of case.
    byKey.set(name.length <= 3 ? name : name.toLowerCase(), e)
  }
}

/** Looks up any term, chord symbol or numeral. Undefined when there is nothing to explain. */
export function lookupTerm(raw: string): TermInfo | undefined {
  const text = raw.trim()
  if (!text) return undefined
  const entry = byKey.get(text) ?? byKey.get(text.toLowerCase())
  if (entry) return fromEntry(entry)
  const chord = parseChordSymbol(text)
  if (chord) return fromChord(text, chord)
  const numeral = NUMERAL_TERM.exec(text)
  if (numeral) return fromNumeral(text, numeral)
  return undefined
}
