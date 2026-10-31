import { type Chord, chordSymbol, chordTones, parseChordSymbol } from '../theory/chord'
import { ALL_KEYS, type Key, type KeyId, keyId, keyName, keyScale, parseKey } from '../theory/key'
import { parseNote, pc } from '../theory/note'
import { numeralOf, parseNumeral } from '../theory/numeral'
import { scaleNotes } from '../theory/scale'

export interface ParsedChord {
  /** What the player typed. */
  text: string
  symbol: string
  numeral: string
  /** What the progression generator plays: the numeral in plain text (`bVI`), or the symbol when there is none. */
  step: string
}

export type ParsedProgression =
  | { ok: true; key: KeyId; keyGuessed: boolean; chords: ParsedChord[]; name: string }
  | { ok: false; error: string; chords: ParsedChord[] }

const NUMERAL_START = /^[b♭#♯]?(?:VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)/
const MINOR = new Set(['minor', 'm7', 'madd9', 'm6', 'mMaj7'])

function parseKeyText(text: string): Key | undefined {
  const m = /^([A-Ga-g])\s*([#♯b♭]?)\s*(m|min|minor|maj|major)?$/.exec(text.trim().replace(/\s+/g, ' '))
  if (!m) return undefined
  const [, letter = 'C', acc = '', mode = ''] = m
  try {
    const tonic = parseNote(`${letter.toUpperCase()}${acc}`)
    return { tonic, mode: mode.startsWith('m') && !mode.startsWith('ma') ? 'minor' : 'major' }
  } catch {
    return undefined
  }
}

/** The key of our 24 with this tonic and mode, so C♯ major is read as D♭, the way the course spells it. */
function courseKey(key: Key): Key {
  const id = ALL_KEYS.find((k) => {
    const other = parseKey(k)
    return other.mode === key.mode && pc(other.tonic) === pc(key.tonic)
  })
  return id ? parseKey(id) : key
}

/** How well a list of chords sits in a key: chords made only of its notes, and starting or ending on its tonic. */
function keyScore(chords: Chord[], key: Key): number {
  const scale = new Set(scaleNotes(key.tonic, keyScale(key)).map(pc))
  const harmonic = new Set(scaleNotes(key.tonic, key.mode === 'minor' ? 'harmonicMinor' : 'major').map(pc))
  let score = 0
  for (const c of chords) {
    const tones = chordTones(c).map((t) => pc(t.note))
    if (tones.every((t) => scale.has(t))) score += 2
    else if (tones.every((t) => harmonic.has(t))) score += 1.5
  }
  const tonicChord = (c: Chord | undefined) =>
    c !== undefined && pc(c.root) === pc(key.tonic) && MINOR.has(c.quality) === (key.mode === 'minor')
  if (tonicChord(chords[0])) score += 2
  if (tonicChord(chords.at(-1))) score += 1
  return score
}

/** The most likely key for a list of chords. Ties go to the key that comes first in the course. */
export function guessKey(chords: Chord[]): Key {
  let best = parseKey('C')
  let bestScore = -1
  for (const id of ALL_KEYS) {
    const key = parseKey(id)
    const score = keyScore(chords, key)
    if (score > bestScore) {
      best = key
      bestScore = score
    }
  }
  return best
}

function plain(numeral: string): string {
  return numeral.replace(/♭/g, 'b').replace(/♯/g, '#')
}

function describeChord(text: string, chord: Chord, key: Key, fromNumeral: boolean): ParsedChord {
  const numeral = chord.bass
    ? `${numeralOf(chord, key)}/${chordSymbol(chord).split('/')[1]}`
    : numeralOf(chord, key)
  let step = fromNumeral ? plain(text) : chordSymbol(chord)
  // A chord typed by name is played from its numeral when the numeral means exactly that chord, so it counts
  // towards the same skill as the course's progressions.
  if (!fromNumeral && !chord.bass) {
    try {
      const back = parseNumeral(numeral, key)
      if (pc(back.root) === pc(chord.root) && back.quality === chord.quality && !back.bass)
        step = plain(numeral)
    } catch {
      // No numeral spelling for this one (a minor-major seventh, say); the symbol is used.
    }
  }
  return { text, symbol: chordSymbol(chord), numeral, step }
}

/**
 * Reads a progression the way a producer would type it: numerals with a key ("i ♭VI ♭III ♭VII in D minor") or
 * chord names, with or without a key ("Dm B♭ F C"). Without a key, the most likely one is chosen.
 */
export function parseProgressionText(input: string): ParsedProgression {
  const text = input.trim()
  if (!text) return { ok: false, error: 'Type some chords first.', chords: [] }

  const split = /^(.*?)\s+in\s+(.+)$/i.exec(text)
  const body = (split?.[1] ?? text).trim()
  let key: Key | undefined
  if (split) {
    key = parseKeyText(split[2] ?? '')
    if (!key)
      return {
        ok: false,
        error: `I couldn’t read the key “${split[2]}”. Write it like “D minor”, “Dm”, “E♭ major” or “G”.`,
        chords: [],
      }
    key = courseKey(key)
  }

  const tokens = body.split(/[\s,|–—→>-]+/).filter(Boolean)
  if (tokens.length > 16)
    return {
      ok: false,
      error: 'That is a lot of chords. Keep a progression to sixteen or fewer.',
      chords: [],
    }

  const isNumeral = tokens.map((t) => NUMERAL_START.test(t))
  if (isNumeral.some(Boolean) && !key)
    return {
      ok: false,
      error: 'Numerals need a key to belong to. Add one at the end, for example “in D minor”.',
      chords: [],
    }

  const chords: { text: string; chord: Chord; numeral: boolean }[] = []
  for (const [i, t] of tokens.entries()) {
    let chord: Chord | undefined
    if (isNumeral[i] && key) {
      try {
        chord = parseNumeral(t, key)
      } catch {
        chord = undefined
      }
    } else {
      chord = parseChordSymbol(t)
    }
    if (!chord)
      return {
        ok: false,
        error: `I couldn’t read “${t}”. Write chords as names, such as Dm or B♭maj7, or as numerals, such as i or ♭VI.`,
        chords: [],
      }
    chords.push({ text: t, chord, numeral: Boolean(isNumeral[i]) })
  }

  const keyGuessed = !key
  const home = key ?? guessKey(chords.map((c) => c.chord))
  const parsed = chords.map((c) => describeChord(c.text, c.chord, home, c.numeral))
  const name = `${parsed.map((c) => (chords.every((x) => x.numeral) ? c.numeral : c.symbol)).join(' – ')} in ${keyName(home)}`
  return { ok: true, key: keyId(home), keyGuessed, chords: parsed, name }
}
