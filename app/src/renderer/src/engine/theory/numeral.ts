import { type Chord, chordTones, type Quality } from './chord'
import { type Key, keyScale } from './key'
import { mod12, type Note, pc, transpose } from './note'
import { SEVEN_NOTE, scaleNotes } from './scale'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
const MAJOR = SEVEN_NOTE.major as number[]

/**
 * Numerals are read against the major scale on the tonic, the convention in film and popular music:
 * ♭VI is the chord on the lowered sixth whether the key is major or minor.
 */
function rootFromDegree(key: Key, degree: number, accidental: number): Note {
  return transpose(key.tonic, degree - 1, (MAJOR[degree - 1] ?? 0) + accidental)
}

const NUMERAL =
  /^([b♭#♯]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°|o|ø|\+)?(maj7|Δ7|7|sus2|sus4|add9|5)?(?:\/([1-7]))?$/

/**
 * Parses "I", "ii7", "♭VI", "V7", "vii°", "iiø7", "IVmaj7", "Vsus4" and "i5" (an open fifth) in a key.
 * A slash and a scale degree puts that degree of the key in the bass: "IV/1" is IV over the tonic, a pedal.
 */
export function parseNumeral(text: string, key: Key): Chord {
  const m = NUMERAL.exec(text.trim())
  if (!m) throw new Error(`Not a Roman numeral: "${text}"`)
  const [, accText = '', roman = 'I', mark, suffix, bassDegree] = m
  const degree = ROMAN.indexOf(roman.toUpperCase()) + 1
  const accidental = accText === 'b' || accText === '♭' ? -1 : accText ? 1 : 0
  const upper = roman === roman.toUpperCase()
  const root = rootFromDegree(key, degree, accidental)

  let quality: Quality
  if (mark === 'ø') quality = 'm7b5'
  else if (mark === '°' || mark === 'o') quality = suffix === '7' ? 'dim7' : 'dim'
  else if (mark === '+') quality = 'aug'
  else if (suffix === '5') quality = 'power'
  else if (suffix === 'sus2' || suffix === 'sus4') quality = suffix
  else if (suffix === 'add9') quality = upper ? 'add9' : 'madd9'
  else if (suffix === 'maj7' || suffix === 'Δ7') quality = upper ? 'maj7' : 'mMaj7'
  else if (suffix === '7') quality = upper ? 'dom7' : 'm7'
  else quality = upper ? 'major' : 'minor'
  const bass = bassDegree ? scaleNotes(key.tonic, keyScale(key))[Number(bassDegree) - 1] : undefined
  return bass ? { root, quality, bass } : { root, quality }
}

const TRIAD_BY_INTERVALS: Record<string, Quality> = {
  '4,7': 'major',
  '3,7': 'minor',
  '3,6': 'dim',
  '4,8': 'aug',
}
const SEVENTH_BY_INTERVALS: Record<string, Quality> = {
  '4,7,11': 'maj7',
  '3,7,10': 'm7',
  '4,7,10': 'dom7',
  '3,6,10': 'm7b5',
  '3,6,9': 'dim7',
  '3,7,11': 'mMaj7',
}

/**
 * The chord built on a degree of the key by stacking the key's own notes in thirds.
 * In minor keys `raisedSeventh` uses the harmonic minor's leading note, giving the major V and vii°.
 */
export function diatonicChord(
  key: Key,
  degree: number,
  size: 'triad' | 'seventh' = 'triad',
  raisedSeventh = false,
): Chord | undefined {
  const scale = key.mode === 'minor' && raisedSeventh ? 'harmonicMinor' : keyScale(key)
  const notes = scaleNotes(key.tonic, scale)
  const at = (i: number) => notes[(degree - 1 + i) % 7] as Note
  const root = at(0)
  const intervals = [2, 4, ...(size === 'seventh' ? [6] : [])].map((i) => mod12(pc(at(i)) - pc(root)))
  const quality = (size === 'triad' ? TRIAD_BY_INTERVALS : SEVENTH_BY_INTERVALS)[intervals.join(',')]
  return quality ? { root, quality } : undefined
}

const LOWER: Quality[] = ['minor', 'dim', 'm7', 'm7b5', 'dim7', 'mMaj7', 'madd9']
const SUFFIX: Partial<Record<Quality, string>> = {
  dim: '°',
  aug: '+',
  maj7: 'maj7',
  dom7: '7',
  m7: '7',
  m7b5: 'ø7',
  dim7: '°7',
  mMaj7: '(maj7)',
  sus2: 'sus2',
  sus4: 'sus4',
  add9: 'add9',
  madd9: 'add9',
  '7sus4': '7sus4',
  six: '6',
  m6: '6',
  power: '5',
}

/** Figured-bass endings for inversions: I6, I64, V65, V43, V42. */
const TRIAD_FIGURES = ['', '6', '64']
const SEVENTH_FIGURES = ['', '65', '43', '42']

/** The numeral for a chord in a key: "♭VI", "ii7", "V65", "vii°6". */
export function numeralOf(chord: Chord, key: Key, inversion = 0): string {
  const offset = mod12(pc(chord.root) - pc(key.tonic))
  // Prefer the degree whose letter matches the spelling (E♭ in C is ♭III, not ♯II).
  const letterDegree =
    (('CDEFGAB'.indexOf(chord.root.letter) - 'CDEFGAB'.indexOf(key.tonic.letter) + 7) % 7) + 1
  let accidental = offset - (MAJOR[letterDegree - 1] ?? 0)
  if (accidental > 6) accidental -= 12
  if (accidental < -6) accidental += 12
  const accText = accidental < 0 ? '♭'.repeat(-accidental) : '♯'.repeat(accidental)
  const roman = ROMAN[letterDegree - 1] ?? 'I'
  const isSeventh = chordTones(chord).length === 4 && chord.quality !== 'add9' && chord.quality !== 'madd9'
  const figures = (isSeventh ? SEVENTH_FIGURES : TRIAD_FIGURES)[inversion] ?? ''
  const suffix = SUFFIX[chord.quality] ?? ''
  const base = `${accText}${LOWER.includes(chord.quality) ? roman.toLowerCase() : roman}`
  // Inversion figures replace a plain 7 (V7 in first inversion is V65), but keep other marks.
  if (figures && (suffix === '7' || suffix === '°7' || suffix === 'ø7'))
    return `${base}${suffix.replace('7', '')}${figures}`
  return `${base}${suffix}${figures}`
}
