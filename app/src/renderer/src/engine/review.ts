import type { Snapshot } from '@shared/progress'
import { conceptById } from './concepts'
import type { GeneratorSpec, IntervalName } from './generators/spec'
import type { Quality } from './theory/chord'
import { keyName, parseKey } from './theory/key'
import { noteText, parseNote } from './theory/note'

export function splitSkill(id: string): { concept: string; key?: string } {
  const [concept = id, key] = id.split('@')
  return { concept, key }
}

const CHORD_SHAPE = /^(triad|chord)\.([A-Za-z0-9]+)(?:\.inv(\d))?$/

/** An exercise that practises one skill, or undefined if the skill can't be practised on its own. */
export function specForSkill(id: string): GeneratorSpec | undefined {
  const { concept, key } = splitSkill(id)
  if (concept.startsWith('progression.') && key) {
    return { kind: 'progression', key, numerals: concept.slice('progression.'.length).split('-'), repeat: 2 }
  }
  if (concept === 'fivefinger' && key) return { kind: 'legato', key, joined: false }
  if (concept.startsWith('interval.'))
    return { kind: 'interval', intervals: [concept.slice(9) as IntervalName], count: 6 }
  const shape = CHORD_SHAPE.exec(concept)
  if (shape && key) {
    return {
      kind: 'chords',
      roots: [key],
      qualities: [shape[2] as Quality],
      inversions: [Number(shape[3] ?? 0)],
      count: 4,
    }
  }
  const c = conceptById(concept)
  return c ? c.spec(key ?? 'C') : undefined
}

/** A readable name for a skill: "The major scale in D major", "D minor triad, first inversion". */
export function skillLabel(id: string): string {
  const { concept, key } = splitSkill(id)
  const shape = CHORD_SHAPE.exec(concept)
  if (shape && key) {
    const inv = Number(shape[3] ?? 0)
    const q =
      shape[2] === 'major'
        ? 'major'
        : shape[2] === 'minor'
          ? 'minor'
          : shape[2] === 'dim'
            ? 'diminished'
            : shape[2]
    return `${noteText(parseNote(key))} ${q}${inv ? `, ${['', 'first', 'second', 'third'][inv]} inversion` : ''}`
  }
  if (concept.startsWith('progression.')) {
    const numerals = concept
      .slice(12)
      .split('-')
      .map((n) => n.replace(/^b(?=[IViv])/, '♭').replace(/^#(?=[IViv])/, '♯'))
    return `${numerals.join('–')}${key ? ` in ${keyName(parseKey(key))}` : ''}`
  }
  if (concept === 'fivefinger') return `Five-finger position${key ? ` in ${keyName(parseKey(key))}` : ''}`
  if (concept.startsWith('interval.')) return `The interval ${concept.slice(9)}`
  const c = conceptById(concept)
  const label = c?.label ?? concept
  if (c?.keying === 'root' && key) return `${label} on ${noteText(parseNote(key))}`
  return key ? `${label} in ${keyName(parseKey(key))}` : label
}

/** Skills due for review, soonest first, that can be practised on their own. */
export function dueSkills(snapshot: Snapshot, now = new Date()): string[] {
  return Object.entries(snapshot.skills)
    .filter(([id, s]) => s.due && Date.parse(s.due) <= now.getTime() && specForSkill(id))
    .sort(([, a], [, b]) => Date.parse(a.due ?? '') - Date.parse(b.due ?? ''))
    .map(([id]) => id)
}
