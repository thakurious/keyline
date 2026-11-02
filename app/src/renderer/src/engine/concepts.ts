import { TUNES } from '@/content/melodies'
import type { GeneratorSpec } from './generators/spec'
import type { Quality } from './theory/chord'
import { ALL_KEYS, type KeyId, parseKey } from './theory/key'
import { noteId } from './theory/note'
import type { ScaleName } from './theory/scale'

/**
 * The concept catalogue: everything the course can teach, as data.
 * A skill is a concept in a key (docs/03 §9.1); `spec` turns the concept into exercises for that key.
 */

export type Family =
  | 'geography'
  | 'touch'
  | 'rhythm'
  | 'scales'
  | 'intervals'
  | 'chords'
  | 'harmony'
  | 'progressions'
  | 'melody'
  | 'ear'
  | 'orchestration'

/**
 * How a concept relates to keys:
 * - `none`: the same everywhere (touch, intervals);
 * - `key`: practised in a key (scales, progressions);
 * - `root`: a chord shape built on a root note (major triad on E♭).
 */
export type Keying = 'none' | 'key' | 'root'

export interface Concept {
  /** Prefix of the skill ids its exercises produce. */
  id: string
  label: string
  family: Family
  keying: Keying
  /** For `key` concepts: major keys, minor keys or both. */
  modes?: ('major' | 'minor')[]
  /** Main campaign or side quest (docs/03 §4, §6). */
  path: 'main' | 'side'
  /** Keyboard size the concept needs, for the hardware branches (docs/03 §7); every other concept works on 25 keys. */
  minKeys?: number
  spec: (key: KeyId) => GeneratorSpec
}

const MAJOR: ('major' | 'minor')[] = ['major']
const MINOR: ('major' | 'minor')[] = ['minor']
const BOTH: ('major' | 'minor')[] = ['major', 'minor']

/** Root note id of a key, for chord-shape concepts: "Ebm" → "Eb". */
export function rootOf(key: KeyId): string {
  return noteId(parseKey(key).tonic)
}

function scaleConcept(
  scale: ScaleName,
  label: string,
  modes: ('major' | 'minor')[],
  path: 'main' | 'side',
  keying: 'key' | 'root' = 'key',
): Concept {
  return {
    id: `scale.${scale}`,
    label,
    family: 'scales',
    keying,
    modes,
    path,
    spec: (key) => ({ kind: 'scale', key, scale }),
  }
}

function chordConcept(id: string, quality: Quality, label: string, path: 'main' | 'side'): Concept {
  return {
    id,
    label,
    family: 'chords',
    keying: 'root',
    path,
    spec: (key) => ({
      kind: 'chords',
      roots: [rootOf(key)],
      qualities: [quality],
      inversions: [0],
      count: 4,
    }),
  }
}

function progression(
  numerals: string[],
  label: string,
  modes: ('major' | 'minor')[],
  path: 'main' | 'side',
): Concept {
  return {
    id: `progression.${numerals.join('-')}`,
    label,
    family: 'progressions',
    keying: 'key',
    modes,
    path,
    spec: (key) => ({ kind: 'progression', key, numerals, repeat: 2 }),
  }
}

export const CONCEPTS: Concept[] = [
  // Geography, touch and time
  {
    id: 'geo.findNotes',
    label: 'Finding any note',
    family: 'geography',
    keying: 'none',
    path: 'main',
    spec: () => ({ kind: 'findNotes', count: 12 }),
  },
  {
    id: 'touch.velocity',
    label: 'Soft, medium and loud',
    family: 'touch',
    keying: 'none',
    path: 'main',
    spec: () => ({ kind: 'velocity', count: 9 }),
  },
  {
    id: 'touch.legato',
    label: 'Joined-up (legato) playing',
    family: 'touch',
    keying: 'none',
    path: 'main',
    spec: () => ({ kind: 'legato', key: 'C' }),
  },
  {
    id: 'rhythm.pulse',
    label: 'Playing to a click',
    family: 'rhythm',
    keying: 'none',
    path: 'main',
    spec: () => ({ kind: 'rhythm', pattern: [1, 1, 2], repeat: 4 }),
  },

  // Scales
  scaleConcept('major', 'The major scale', MAJOR, 'main'),
  scaleConcept('naturalMinor', 'The natural minor scale', MINOR, 'main'),
  scaleConcept('harmonicMinor', 'The harmonic minor scale', MINOR, 'side'),
  scaleConcept('melodicMinor', 'The melodic minor scale', MINOR, 'side'),
  scaleConcept('majorPentatonic', 'The major pentatonic', MAJOR, 'main'),
  scaleConcept('minorPentatonic', 'The minor pentatonic', MINOR, 'main'),
  scaleConcept('dorian', 'Dorian', MINOR, 'main'),
  scaleConcept('lydian', 'Lydian', MAJOR, 'main'),
  scaleConcept('mixolydian', 'Mixolydian', MAJOR, 'side'),
  scaleConcept('phrygian', 'Phrygian', MINOR, 'side'),
  scaleConcept('locrian', 'Locrian', MINOR, 'side'),
  scaleConcept('phrygianDominant', 'The Phrygian dominant scale', MINOR, 'side'),
  scaleConcept('blues', 'The blues scale', MINOR, 'side'),
  // Symmetrical scales belong to a note, not a key: skills are named by their starting note, as chord shapes are.
  scaleConcept('wholeTone', 'The whole-tone scale', MAJOR, 'side', 'root'),
  scaleConcept('octatonic', 'The octatonic scale', MAJOR, 'side', 'root'),

  // Intervals
  {
    id: 'interval',
    label: 'Steps and leaps',
    family: 'intervals',
    keying: 'none',
    path: 'main',
    spec: () => ({ kind: 'interval', intervals: ['M2', 'M3', 'm3', 'P5', 'P8'], count: 8 }),
  },

  // Chord shapes on any root
  chordConcept('triad.major', 'major', 'The major triad', 'main'),
  chordConcept('triad.minor', 'minor', 'The minor triad', 'main'),
  chordConcept('triad.dim', 'dim', 'The diminished triad', 'main'),
  chordConcept('triad.aug', 'aug', 'The augmented triad', 'side'),
  chordConcept('chord.maj7', 'maj7', 'The major seventh', 'main'),
  chordConcept('chord.m7', 'm7', 'The minor seventh', 'main'),
  chordConcept('chord.dom7', 'dom7', 'The dominant seventh', 'main'),
  chordConcept('chord.sus2', 'sus2', 'The sus2 chord', 'main'),
  chordConcept('chord.sus4', 'sus4', 'The sus4 chord', 'main'),
  chordConcept('chord.add9', 'add9', 'The add9 chord', 'main'),
  chordConcept('chord.power', 'power', 'Open fifths', 'main'),
  chordConcept('chord.m7b5', 'm7b5', 'The half-diminished seventh', 'side'),
  chordConcept('chord.dim7', 'dim7', 'The diminished seventh', 'side'),
  chordConcept('chord.mMaj7', 'mMaj7', 'The minor-major seventh', 'side'),
  chordConcept('chord.maj9', 'maj9', 'The major ninth', 'side'),
  chordConcept('chord.dom9', 'dom9', 'The dominant ninth', 'side'),
  chordConcept('chord.m9', 'm9', 'The minor ninth', 'side'),
  chordConcept('chord.dom11', 'dom11', 'The dominant eleventh', 'side'),
  chordConcept('chord.m11', 'm11', 'The minor eleventh', 'side'),
  chordConcept('chord.maj13', 'maj13', 'The major thirteenth', 'side'),
  chordConcept('chord.dom13', 'dom13', 'The dominant thirteenth', 'side'),
  chordConcept('chord.m13', 'm13', 'The minor thirteenth', 'side'),
  chordConcept('chord.dom7b9', 'dom7b9', 'The seven flat nine', 'side'),
  chordConcept('chord.dom7s9', 'dom7s9', 'The seven sharp nine', 'side'),
  chordConcept('chord.dom7s5', 'dom7s5', 'The seven sharp five', 'side'),
  chordConcept('chord.dom7b5', 'dom7b5', 'The seven flat five', 'side'),
  chordConcept('chord.quartal3', 'quartal3', 'The three-note quartal chord', 'side'),
  chordConcept('chord.quartal4', 'quartal4', 'The four-note quartal chord', 'side'),
  chordConcept('chord.polyWhole', 'polyWhole', 'The polychord a whole step up', 'side'),
  chordConcept('chord.polyFlat7', 'polyFlat7', 'The polychord from the flat seventh', 'side'),
  chordConcept('chord.polyTritone', 'polyTritone', 'The polychord a tritone up', 'side'),

  // The chords of a key
  {
    id: 'diatonic.triads',
    label: 'The seven chords of a key',
    family: 'harmony',
    keying: 'key',
    modes: BOTH,
    path: 'main',
    spec: (key) => ({ kind: 'diatonic', key, raisedSeventh: key.endsWith('m') }),
  },
  {
    id: 'diatonic.sevenths',
    label: 'The seventh chords of a key',
    family: 'harmony',
    keying: 'key',
    modes: BOTH,
    path: 'main',
    spec: (key) => ({ kind: 'diatonic', key, size: 'seventh' }),
  },
  {
    id: 'inversions.triads',
    label: 'Triads in every position',
    family: 'harmony',
    keying: 'key',
    modes: BOTH,
    path: 'main',
    spec: (key) => ({ kind: 'diatonic', key, inversions: [0, 1, 2], order: 'random', count: 12 }),
  },
  {
    id: 'voiceLeading',
    label: 'Moving smoothly between chords',
    family: 'harmony',
    keying: 'key',
    modes: MAJOR,
    path: 'main',
    spec: (key) => ({ kind: 'progression', key, numerals: ['I', 'IV', 'V', 'I'], repeat: 2 }),
  },

  // Progressions
  progression(['I', 'V', 'vi', 'IV'], 'I–V–vi–IV', MAJOR, 'main'),
  progression(['vi', 'IV', 'I', 'V'], 'vi–IV–I–V', MAJOR, 'main'),
  progression(['I', 'vi', 'IV', 'V'], 'I–vi–IV–V', MAJOR, 'main'),
  progression(['ii', 'V', 'I'], 'ii–V–I', MAJOR, 'main'),
  progression(['ii7', 'V7', 'Imaj7'], 'ii7–V7–Imaj7', MAJOR, 'main'),
  progression(['I', 'iv', 'I'], 'The borrowed iv', MAJOR, 'main'),
  progression(['I', '♭VI', '♭VII', 'I'], '♭VI–♭VII–I', MAJOR, 'main'),
  progression(['i', '♭VI', '♭III', '♭VII'], 'The epic minor loop', MINOR, 'main'),
  progression(['i', 'iv', 'V', 'i'], 'i–iv–V–i', MINOR, 'main'),
  progression(['i', '♭VII', '♭VI', 'V'], 'The Andalusian descent', MINOR, 'main'),
  progression(['i', 'IV'], 'The Dorian lift', MINOR, 'main'),
  progression(['I', 'II'], 'The Lydian lift', MAJOR, 'main'),

  // The harmony lab (docs/03 §6)
  progression(['I', 'V7/V', 'V7', 'I'], 'The secondary dominant V7/V', MAJOR, 'side'),
  progression(['ii7', '♭II7', 'Imaj7'], 'The tritone substitution', MAJOR, 'side'),
  progression(['i', 'N6', 'V', 'i'], 'The Neapolitan sixth', MINOR, 'side'),
  progression(['i', 'Ger+6', 'V', 'i'], 'The German augmented sixth', MINOR, 'side'),

  // Melody and ear
  {
    id: 'melody.degrees',
    label: 'Melodies from scale degrees',
    family: 'melody',
    keying: 'key',
    modes: BOTH,
    path: 'main',
    spec: (key) => ({ kind: 'melody', key, tokens: '1/q 2/q 3/q 5/q | 4/q 3/q 2/h | 3/q 2/q 1/h' }),
  },
  // The melody library (docs/03 §6): each tune is a concept, played in every key of its mode.
  ...TUNES.map(
    (tune): Concept => ({
      id: `melody.tune.${tune.id}`,
      label: tune.title,
      family: 'melody',
      keying: 'key',
      modes: tune.mode === 'major' ? MAJOR : MINOR,
      path: 'side',
      spec: (key) => ({
        kind: 'melody',
        key,
        title: tune.title,
        tokens: tune.tokens,
        chords: tune.chords,
        beatsPerBar: tune.beatsPerBar,
        tune: tune.id,
      }),
    }),
  ),

  // Piano Sketch (docs/03 §7): a tune in the right hand over an accompaniment in the left
  ...(['block', 'rock', 'arpeggio'] as const).map(
    (pattern): Concept => ({
      id: `sketch.${pattern}`,
      label: {
        block: 'A tune over block chords',
        rock: 'A tune over a rocking left hand',
        arpeggio: 'A tune over arpeggios',
      }[pattern],
      family: 'melody',
      keying: 'key',
      modes: MAJOR,
      path: 'side',
      minKeys: 61,
      spec: (key) => ({
        kind: 'sketch',
        key,
        pattern,
        tokens: '3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q | 1/q 1/q 2/q 3/q | 3/q. 2/e 2/h',
        chords: ['I', 'I', 'I', 'V7'],
      }),
    }),
  ),

  // Orchestral Reduction (docs/03 §7): the passes of a cue played as one piece, with both hands
  {
    id: 'orchestration.reduction',
    label: 'A cue played as one piece',
    family: 'orchestration',
    keying: 'none',
    path: 'side',
    minKeys: 88,
    spec: () => ({
      kind: 'reduction',
      passes: [
        { spec: { kind: 'melody', key: 'F', tokens: '1/w | 6_/w | 4_/w | 1/w' }, at: 40 },
        { spec: { kind: 'melody', key: 'F', tokens: '3/h 5/h | 6/h. 5/q | 4/h 6/q 4/q | 3/w' }, at: 74 },
      ],
    }),
  },

  // Orchestration (Act V)
  {
    id: 'orchestration.register',
    label: 'The same music in different registers',
    family: 'orchestration',
    keying: 'none',
    path: 'main',
    spec: () => ({ kind: 'melody', key: 'C', tokens: '1/q 3/q 5/q 3/q | 4/q 2/q 1/h', register: 48 }),
  },
  {
    id: 'orchestration.spacing',
    label: 'Spacing a chord like an orchestra',
    family: 'orchestration',
    keying: 'none',
    path: 'main',
    spec: () => ({
      kind: 'passage',
      title: 'C major spaced like an orchestra',
      key: 'C',
      notes: [48, 55, 64, 67, 72].map((midi) => ({ midi, start: 0, dur: 4 })),
      keepRegister: true,
      skills: ['orchestration.spacing'],
    }),
  },
  {
    id: 'orchestration.doubling',
    label: 'Doubling a line in octaves',
    family: 'orchestration',
    keying: 'none',
    path: 'main',
    spec: () => ({ kind: 'melody', key: 'C', tokens: '1/q 2/q 3/q 2/q | 1/w', double: 'up' }),
  },
  {
    id: 'touch.shaping',
    label: 'Shaping a phrase with dynamics',
    family: 'touch',
    keying: 'none',
    path: 'main',
    spec: () => ({
      kind: 'melody',
      key: 'C',
      tokens: '1/q 2/q 3/q 4/q | 5/q 6/q 7/q 1^/q',
      dynamics: ['p', 'p', 'mf', 'mf', 'mf', 'f', 'f', 'f'],
    }),
  },
  {
    id: 'create.improvise',
    label: 'Improvising over a loop',
    family: 'melody',
    keying: 'key',
    modes: BOTH,
    path: 'main',
    spec: (key) => ({
      kind: 'create',
      key,
      brief: 'improvise',
      numerals: key.endsWith('m') ? ['i', 'bVI', 'bIII', 'bVII'] : ['I', 'V', 'vi', 'IV'],
      scale: key.endsWith('m') ? 'minorPentatonic' : 'majorPentatonic',
    }),
  },
  {
    id: 'create.questionAnswer',
    label: 'Question and answer phrases',
    family: 'melody',
    keying: 'key',
    modes: BOTH,
    path: 'main',
    spec: (key) => ({
      kind: 'create',
      key,
      brief: 'questionAnswer',
      numerals: key.endsWith('m') ? ['i', 'bVII', 'bVII', 'i'] : ['I', 'V', 'V', 'I'],
    }),
  },
  {
    id: 'create.theme',
    label: 'A theme over chords',
    family: 'melody',
    keying: 'key',
    modes: BOTH,
    path: 'main',
    spec: (key) => ({
      kind: 'create',
      key,
      brief: 'theme',
      numerals: key.endsWith('m') ? ['i', 'bVI', 'bIII', 'bVII'] : ['I', 'V', 'vi', 'IV'],
    }),
  },
  {
    id: 'ear.echo',
    label: 'Hear it, play it back',
    family: 'ear',
    keying: 'key',
    modes: BOTH,
    path: 'main',
    spec: (key) => ({ kind: 'echo', key, length: 4 }),
  },
]

export function conceptById(id: string): Concept | undefined {
  return CONCEPTS.find((c) => c.id === id)
}

/** The keys a concept can be practised in. Root-keyed concepts use the twelve major tonics. */
export function keysFor(concept: Concept): KeyId[] {
  if (concept.keying === 'none') return []
  if (concept.keying === 'root') return ALL_KEYS.filter((k) => !k.endsWith('m'))
  return ALL_KEYS.filter((k) => (concept.modes ?? BOTH).includes(k.endsWith('m') ? 'minor' : 'major'))
}

export function skillId(concept: Concept, key?: KeyId): string {
  if (concept.keying === 'none' || !key) return concept.id
  return `${concept.id}@${concept.keying === 'root' ? rootOf(key) : key}`
}
