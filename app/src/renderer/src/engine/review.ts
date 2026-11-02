import type { Snapshot } from '@shared/progress'
import { conceptById } from './concepts'
import { type GeneratorSpec, INTERVALS, type IntervalName } from './generators/spec'
import { QUALITIES, type Quality } from './theory/chord'
import { keyName, parseKey } from './theory/key'
import { noteText, parseNote } from './theory/note'

export function splitSkill(id: string): { concept: string; key?: string } {
  const [concept = id, key] = id.split('@')
  return { concept, key }
}

const EAR_ROOTS = ['C', 'D', 'F', 'G', 'A', 'Bb']

/** Ear trials (docs/03 §6): hear it, then play it back; the notes are shown only afterwards. */
function earSpec(concept: string, key?: string): GeneratorSpec | undefined {
  if (concept.startsWith('ear.interval.'))
    return { kind: 'interval', intervals: [concept.slice(13) as IntervalName], count: 6, hidden: true }
  if (concept.startsWith('ear.chord.'))
    return {
      kind: 'chords',
      roots: EAR_ROOTS,
      qualities: [concept.slice(10) as Quality],
      count: 6,
      hidden: true,
    }
  if (concept.startsWith('ear.progression.') && key)
    return {
      kind: 'progression',
      key,
      numerals: concept.slice('ear.progression.'.length).split('-'),
      beatsPerChord: 2,
      hidden: true,
    }
  if (concept.startsWith('ear.dictation.') && key) {
    const length = Number(concept.slice(14))
    return { kind: 'echo', key, length, maxLeap: length > 4 ? 3 : 2, dictation: true }
  }
  return undefined
}

const CHORD_SHAPE = /^(triad|chord)\.([A-Za-z0-9]+)(?:\.inv(\d))?$/

/** An exercise that practises one skill, or undefined if the skill can't be practised on its own. */
export function specForSkill(id: string): GeneratorSpec | undefined {
  const { concept, key } = splitSkill(id)
  if (concept.startsWith('ear.') && concept !== 'ear.echo') return earSpec(concept, key)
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

const NUMBER_WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']

function earLabel(concept: string, key?: string): string | undefined {
  const where = key ? ` in ${keyName(parseKey(key))}` : ''
  if (concept.startsWith('ear.interval.'))
    return `Hearing a ${INTERVALS[concept.slice(13) as IntervalName]?.name ?? concept.slice(13)}`
  if (concept.startsWith('ear.chord.'))
    return `Hearing a ${QUALITIES[concept.slice(10) as Quality]?.name ?? concept.slice(10)} chord`
  if (concept.startsWith('ear.progression.'))
    return `Hearing ${concept.slice(16).split('-').join('–')}${where}`
  if (concept.startsWith('ear.dictation.')) {
    const n = Number(concept.slice(14))
    return `Writing down ${NUMBER_WORD[n] ?? n} notes${where}`
  }
  return undefined
}

/** A readable name for a skill: "The major scale in D major", "D minor triad, first inversion". */
export function skillLabel(id: string): string {
  const { concept, key } = splitSkill(id)
  const ear = earLabel(concept, key)
  if (ear) return ear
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
