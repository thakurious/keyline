import { type Note, noteId, noteText, parseNote, pc } from './note'
import { type ScaleName, scaleNotes } from './scale'

export type KeyMode = 'major' | 'minor'

export interface Key {
  tonic: Note
  mode: KeyMode
}

/** "C", "Eb", "F#m": the compact id used in skill ids. */
export type KeyId = string

export function parseKey(id: KeyId): Key {
  const minor = id.endsWith('m')
  return { tonic: parseNote(minor ? id.slice(0, -1) : id), mode: minor ? 'minor' : 'major' }
}

export function keyId(key: Key): KeyId {
  return `${noteId(key.tonic)}${key.mode === 'minor' ? 'm' : ''}`
}

/** "E♭ major", "F♯ minor". */
export function keyName(key: Key): string {
  return `${noteText(key.tonic)} ${key.mode}`
}

export function keyScale(key: Key): ScaleName {
  return key.mode === 'major' ? 'major' : 'naturalMinor'
}

/** Sharps (+) or flats (−) in the key signature. */
export function signature(key: Key): number {
  const notes = scaleNotes(key.tonic, keyScale(key))
  const sharps = notes.filter((n) => n.acc > 0).reduce((s, n) => s + n.acc, 0)
  const flats = notes.filter((n) => n.acc < 0).reduce((s, n) => s - n.acc, 0)
  return sharps - flats
}

export function relative(key: Key): Key {
  const notes = scaleNotes(key.tonic, keyScale(key))
  return key.mode === 'major'
    ? { tonic: notes[5] as Note, mode: 'minor' }
    : { tonic: notes[2] as Note, mode: 'major' }
}

/**
 * Key rings: the order keys arrive in the course (docs/03-curriculum-engine.md §3), by hand shape and by how
 * often orchestral producers use them.
 */
export const KEY_RINGS: KeyId[][] = [
  ['C', 'G', 'F', 'Am', 'Em', 'Dm'],
  ['D', 'Bb', 'A', 'Bm', 'Gm', 'Cm'],
  ['E', 'Eb', 'Ab', 'F#m', 'Fm', 'C#m'],
  ['B', 'Db', 'F#', 'G#m', 'Bbm', 'Ebm'],
]

export const ALL_KEYS: KeyId[] = KEY_RINGS.flat()

export function ringOf(id: KeyId): number {
  return KEY_RINGS.findIndex((ring) => ring.includes(id)) + 1
}

/** Major keys clockwise round the circle of fifths, with the relative minor of each. */
export const CIRCLE: { major: KeyId; minor: KeyId }[] = [
  ['C', 'Am'],
  ['G', 'Em'],
  ['D', 'Bm'],
  ['A', 'F#m'],
  ['E', 'C#m'],
  ['B', 'G#m'],
  ['F#', 'Ebm'],
  ['Db', 'Bbm'],
  ['Ab', 'Fm'],
  ['Eb', 'Cm'],
  ['Bb', 'Gm'],
  ['F', 'Dm'],
].map(([major, minor]) => ({ major: major as KeyId, minor: minor as KeyId }))

export function tonicPc(key: Key): number {
  return pc(key.tonic)
}
