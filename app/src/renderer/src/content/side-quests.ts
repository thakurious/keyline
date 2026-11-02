import { SWEEPS } from '@shared/quests'
import type { Quest, QuestLine } from './types'

/** What a sweep says about each stage, the same for every concept. */
export const SWEEP_STAGE_TEXT = {
  bronze: 'Play it cleanly once in every key.',
  silver: 'Clean in every key on three different days. Little and often does it.',
  gold: 'Clean at tempo, twice, in every key. Switch the tempo mode on.',
} as const

const SWEEP_TEXT: Record<string, { title: string; intro: string[] }> = {
  'major-scale': {
    title: 'Every major scale',
    intro: [
      'You learned the major scale in a few keys and the shape stayed the same everywhere: whole step, whole step, half step, then three whole steps and a half step. What changes is which keys are black. This sweep takes you through all twelve until none of them feels strange.',
      'Go round the circle of fifths, one key at a time. Each new key adds one sharp or one flat, so your hands only have to learn one new surprise at each step.',
    ],
  },
  'minor-scale': {
    title: 'Every natural minor scale',
    intro: [
      'Natural minor is the major scale started from its sixth note, so every minor key borrows its notes from a major key three semitones above. Playing all twelve is the quickest way to feel that relationship in your hands.',
      'Take the keys in the order the circle gives them. If one stops you, play its relative major first; the notes are the same, only the home note moves.',
    ],
  },
  'major-triad': {
    title: 'Major triads on every note',
    intro: [
      'A major triad is the same small shape on any note: root, four semitones up, then three more. The shape never changes, but a triad on F♯ or D♭ looks nothing like one on C, so your eyes need practice even though your hands do not.',
      'This sweep plays the chord on all twelve roots. Look for the pattern of black and white keys, not for individual note names.',
    ],
  },
  'minor-triad': {
    title: 'Minor triads on every note',
    intro: [
      'A minor triad is a major triad with its middle note dropped by one key. Play it on every root and you will meet the one rule that holds throughout: the outer two notes stay put while the middle one steps down.',
      'Twelve roots, one shape. When you reach an unfamiliar one, find the major triad first and lower the middle finger.',
    ],
  },
  'chords-of-a-key': {
    title: 'The chords of every key',
    intro: [
      'Every key has seven chords of its own: the ones built from its scale. A producer who knows them in every key can play a chord chart in whatever key a singer asks for, and move a loop up or down without thinking.',
      'This sweep covers all twenty-four keys, twelve major and twelve minor. It is the longest sweep, and the one that will do the most for your playing, so there is no hurry.',
    ],
  },
  'sevenths-of-a-key': {
    title: 'The seventh chords of every key',
    intro: [
      'Add one more note on top of each chord of a key and you have its seventh chords: richer, a little jazzier, and the chords behind most film and game harmony. The pattern of maj7, m7 and dominant 7 repeats in every key.',
      'This sweep plays them in all twenty-four keys. Say each chord’s name as you play it; the quality tells you what it will sound like before you hear it.',
    ],
  },
  'pop-loop': {
    title: 'I–V–vi–IV round the circle',
    intro: [
      'I–V–vi–IV is the progression behind a huge share of the songs you know, and a producer is asked for it in whatever key the singer likes. Knowing it in only three keys means transposing in your head. Knowing it in all twelve means just playing it.',
      'Think in numerals, not in chord names: the first chord is home, the second sits a fifth above, and so on. The numerals are the same in every key.',
    ],
  },
  'two-five-one': {
    title: 'ii–V–I round the circle',
    intro: [
      'ii–V–I, played here as ii7–V7–Imaj7, is the most common way to arrive home in music of any style. The ii chord prepares, the V chord pulls, and the I chord lands. The sound is the same in every key, only the starting note moves.',
      'Go round all twelve keys. By the end you should hear the pull of the V chord before you play it, and know where it is going.',
    ],
  },
  'epic-loop': {
    title: 'The epic loop in every minor key',
    intro: [
      'The loop of i, ♭VI, ♭III and ♭VII is the sound of trailers, boss fights and big title themes. You know it in a few keys already; this sweep makes it available in all twelve minor keys when a director asks for a different pitch.',
      'The numerals do the work. Each chord is a fixed distance from home, and the same four steps work from any minor tonic.',
    ],
  },
}

/** How many keys the campaign has already taught a concept in; a sweep opens once those are bronze. */
const TAUGHT_IN: Record<string, number> = { 'pop-loop': 1, 'sevenths-of-a-key': 2 }

function sweep(id: string): Quest {
  const def = SWEEPS.find((s) => s.id === id)
  const text = SWEEP_TEXT[id]
  if (!def || !text) throw new Error(`Unknown sweep ${id}`)
  return {
    id: `S.${id}`,
    title: text.title,
    minutes: Math.round(def.keys * 1.5),
    intro: text.intro,
    goal: { kind: 'sweep', concept: def.concept, keys: def.keys },
    unlock: { skill: def.concept, tier: 'bronze', keys: TAUGHT_IN[id] ?? 3 },
  }
}

/** Side quests (docs/03 §6), in the order the course map lists them. */
export const QUEST_LINES: QuestLine[] = [
  {
    id: 'sweeps',
    title: 'Circle sweeps',
    framing:
      'The course teaches each idea in a few keys and trusts you to spread it. A sweep is the spreading, done on purpose: one idea, every key, round the circle. Bronze, silver and gold ask for the same thing three times over, clean, clean again, and clean in time.',
    quests: SWEEPS.map((s) => sweep(s.id)),
  },
]
