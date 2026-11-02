import {
  CHORD_SETS,
  CHORD_SWEEPS,
  chordSetSkills,
  EAR_LADDERS,
  HARMONY_SETS,
  HARMONY_SWEEPS,
  MODE_SWEEPS,
  MODE_WHEEL,
  MODULATIONS,
  REHARMONISATIONS,
  SCALE_SWEEPS,
  SWEEPS,
  TRIALS,
  TUNE_SWEEPS,
} from '@shared/quests'
import { chordSymbol, type Quality } from '@/engine/theory/chord'
import { parseNote } from '@/engine/theory/note'
import type { Rule } from '@/engine/unlock'
import { TUNES, type Tune } from './melodies'
import type { MissionItem, Quest, QuestGoal, QuestLine } from './types'

/** What a quest says about each stage, the same for every quest of a kind. */
const STAGE_TEXT = {
  sweep: {
    bronze: 'Play it cleanly once in every key.',
    silver: 'Clean in every key on three different days. Little and often does it.',
    gold: 'Clean at tempo, twice, in every key. Switch the tempo mode on.',
  },
  set: {
    bronze: 'Play each one cleanly once.',
    silver: 'Clean on three different days, each one. Little and often does it.',
    gold: 'Clean at tempo, twice, each one. Switch the tempo mode on.',
  },
  trial: {
    bronze: 'Clear the first tempos of the ladder, clean and on the beat.',
    silver: 'Keep climbing: clean and on the beat at each tempo in turn.',
    gold: 'The last tempos, up to full speed, clean and on the beat.',
  },
} as const

export function stageText(goal: QuestGoal, stage: 'bronze' | 'silver' | 'gold'): string {
  return STAGE_TEXT[goal.kind][stage]
}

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

/** Rare modes open with Dorian, the mode the campaign teaches first (docs/03 §9.4). */
const AFTER_DORIAN = { mission: '4.8' } as const

const MODE_TEXT: Record<string, { title: string; intro: string[]; firstSteps: MissionItem[] }> = {
  phrygian: {
    title: 'Phrygian: the dark one',
    intro: [
      'Phrygian is a minor scale with a lowered second note. On the white keys it starts on E, and the step from E up to F is a half step, a tight, anxious little move that you will recognise from flamenco guitar and from every film about something ancient waking up.',
      'The chord that makes it sound like itself is ♭II, the major chord a half step above home. Play E minor, then F major, and you have heard the whole mode in two chords.',
    ],
    firstSteps: [
      {
        spec: { kind: 'scale', key: 'Em', scale: 'phrygian' },
        instruction:
          'E Phrygian: E, F, G, A, B, C, D, E, all white keys. Compare it with E minor, which has F♯; the F is the only difference, and it sits right next to the home note.',
      },
      {
        spec: { kind: 'progression', key: 'Em', numerals: ['i', '♭II'], repeat: 2 },
        instruction:
          'E minor to F major and back. Your thumb stays near E and the other fingers step up a half step. Listen to how the F leans on the E.',
      },
      {
        spec: {
          kind: 'melody',
          key: 'Em',
          title: 'A Phrygian tune in E',
          tokens: '1/q b2/q 1/h | 3/q b2/q 1/h | 5/q 4/q 3/q b2/q | 1/w',
          chords: ['i', '♭II', 'i', '♭II'],
        },
        instruction:
          'A short tune over E minor and F major. The F, the lowered second, keeps coming back like a worry. It ends on E, but not comfortably.',
      },
      {
        spec: { kind: 'scale', key: 'Am', scale: 'phrygian' },
        instruction: 'A Phrygian: A, B♭, C, D, E, F, G, A. The B♭ is the lowered second this time.',
      },
    ],
  },
  mixolydian: {
    title: 'Mixolydian: the easy-going major',
    intro: [
      'Mixolydian is a major scale with a lowered seventh. It is bright like major but relaxed, with none of the pull towards home that a major seventh gives; that is why it sounds like rock riffs, folk tunes and the opening of a good adventure.',
      'On the white keys it starts on G. The chord that shows it off is ♭VII, the major chord a whole step below home: G major, then F major, and the mode is there.',
    ],
    firstSteps: [
      {
        spec: { kind: 'scale', key: 'G', scale: 'mixolydian' },
        instruction:
          'G Mixolydian: G, A, B, C, D, E, F, G, all white keys. Set it against G major, which has F♯; the F natural is the only change, and it takes the pull out of the scale.',
      },
      {
        spec: { kind: 'progression', key: 'G', numerals: ['I', '♭VII'], repeat: 2 },
        instruction:
          'G major to F major and back. The two chords are a whole step apart, and both are major. Hear how easy the move is, with no tension to resolve.',
      },
      {
        spec: {
          kind: 'melody',
          key: 'G',
          title: 'A Mixolydian tune in G',
          tokens: '1/q 3/q 5/h | b7/q 5/q 4/h | 1/q 3/q 5/q b7/q | 1^/w',
          chords: ['I', '♭VII', 'I', 'I'],
        },
        instruction:
          'A short tune over G major and F major. The F in the second bar is the lowered seventh and the root of the second chord, so it is coloured; the tune settles on G.',
      },
      {
        spec: { kind: 'scale', key: 'D', scale: 'mixolydian' },
        instruction: 'D Mixolydian: D, E, F♯, G, A, B, C, D. The C natural is the lowered seventh.',
      },
    ],
  },
  locrian: {
    title: 'Locrian: the unstable one',
    intro: [
      'Locrian is the odd one out. It has a lowered second and a lowered fifth, so the chord on its home note is diminished, and a diminished chord does not want to stay. It is rarely used as a home key, but it is the sound of a floor giving way, and it is worth knowing because horror and sci-fi cues lean on it.',
      'On the white keys it starts on B. You will play the scale, the diminished chord it is built on, and the move up a half step to the major chord on ♭II.',
    ],
    firstSteps: [
      {
        spec: { kind: 'scale', key: 'Bm', scale: 'locrian' },
        instruction:
          'B Locrian: B, C, D, E, F, G, A, B, all white keys. Two notes are lower than in B minor: the C and the F. Listen to how nothing quite sits still.',
      },
      {
        spec: { kind: 'chord', root: 'B', quality: 'dim' },
        instruction:
          'B diminished: B, D and F. A minor third and another minor third, stacked. Press all three and hold them; the chord is a held breath.',
      },
      {
        spec: { kind: 'progression', key: 'Bm', numerals: ['i°', '♭II'], repeat: 2 },
        instruction:
          'B diminished to C major and back. The C is a half step up from home, the same step you heard in Phrygian, but here it lands on an unstable chord.',
      },
      {
        spec: { kind: 'scale', key: 'Em', scale: 'locrian' },
        instruction: 'E Locrian: E, F, G, A, B♭, C, D, E. The F and the B♭ are the two lowered notes.',
      },
    ],
  },
}

function modeQuest(id: string): Quest {
  const def = MODE_SWEEPS.find((s) => s.id === id)
  const text = MODE_TEXT[id]
  if (!def || !text) throw new Error(`Unknown mode ${id}`)
  return {
    id: `R.${id}`,
    title: text.title,
    minutes: 20,
    intro: text.intro,
    goal: { kind: 'sweep', concept: def.concept, keys: def.keys },
    firstSteps: text.firstSteps,
    unlock: AFTER_DORIAN,
  }
}

const SCALE_TEXT: Record<
  string,
  { title: string; unlock: Rule; intro: string[]; firstSteps: MissionItem[] }
> = {
  'harmonic-minor': {
    title: 'Harmonic minor: the raised seventh',
    unlock: { skill: 'scale.naturalMinor', tier: 'bronze', keys: 3 },
    intro: [
      'Harmonic minor is natural minor with one note changed: the seventh is raised by a half step. In A minor the G becomes G♯. That one note is what gives a minor key a proper V chord, since the G♯ is the third of E major, and it leaves a wide, exotic gap between the sixth and seventh notes.',
      'It is the scale behind most of the dramatic minor-key harmony you have played, which is why it is worth knowing in all twelve keys and not only the ones you have met.',
    ],
    firstSteps: [
      {
        spec: { kind: 'scale', key: 'Am', scale: 'harmonicMinor' },
        instruction:
          'A harmonic minor: A, B, C, D, E, F, G♯, A. The white keys of A minor, except that G is now G♯. Feel the stretch from F up to G♯, three half steps in one move.',
      },
      {
        spec: { kind: 'scale', key: 'Am', scale: 'harmonicMinor', direction: 'updown' },
        instruction:
          'Up and back down. Harmonic minor uses the same notes in both directions, so the G♯ comes on the way down too. Keep the stretch relaxed.',
      },
      {
        spec: { kind: 'progression', key: 'Am', numerals: ['i', 'iv', 'V', 'i'], repeat: 2 },
        instruction:
          'A minor, D minor, E major, A minor. The G♯ is inside the E major chord, and it is the note that makes the last move home feel final.',
      },
      {
        spec: {
          kind: 'melody',
          key: 'Am',
          title: 'A harmonic minor tune',
          tokens: '1/q 3/q 5/q 3/q | 4/q 6/q 1^/h | 2/q 4/q #7/q 2^/q | 1^/w',
          chords: ['i', 'iv', 'V', 'i'],
        },
        instruction:
          'A tune over A minor, D minor, E major and A minor. In the third bar the G♯ is a chord note of E major and the line climbs to the A above it.',
      },
      {
        spec: { kind: 'scale', key: 'Em', scale: 'harmonicMinor' },
        instruction: 'E harmonic minor: E, F♯, G, A, B, C, D♯, E. The raised seventh is D♯ this time.',
      },
    ],
  },
  'melodic-minor': {
    title: 'Melodic minor: up and down',
    unlock: { skill: 'scale.naturalMinor', tier: 'bronze', keys: 3 },
    intro: [
      'Harmonic minor has an awkward gap, so classical players smoothed it out: going up, melodic minor raises both the sixth and the seventh, and coming down it goes back to natural minor. Up and down are two different scales with the same name.',
      'Jazz players keep the raised notes in both directions and treat melodic minor as a scale in its own right. You will play both, because you will meet both.',
    ],
    firstSteps: [
      {
        spec: {
          kind: 'scale',
          key: 'Am',
          scale: 'melodicMinor',
          direction: 'updown',
          descend: 'naturalMinor',
        },
        instruction:
          'A melodic minor the classical way. Up: A, B, C, D, E, F♯, G♯, A. Down: A, G, F, E, D, C, B, A, which is plain natural minor. The F♯ and G♯ appear only on the way up.',
      },
      {
        spec: { kind: 'scale', key: 'Am', scale: 'melodicMinor', direction: 'updown' },
        instruction:
          'Now the jazz way: the raised F♯ and G♯ stay in on the way down as well. Same notes both ways, so there is only one scale to learn.',
      },
      {
        spec: { kind: 'chord', root: 'A', quality: 'mMaj7' },
        instruction:
          'The chord this scale makes on its first note: A minor with a major seventh, A, C, E and G♯. It is a tense, filmic chord, minor and bright at once.',
      },
      {
        spec: {
          kind: 'scale',
          key: 'Em',
          scale: 'melodicMinor',
          direction: 'updown',
          descend: 'naturalMinor',
        },
        instruction:
          'E melodic minor, the classical way. Up: E, F♯, G, A, B, C♯, D♯, E. Down: natural minor, with C and D.',
      },
    ],
  },
  blues: {
    title: 'The blues scale',
    unlock: { skill: 'scale.minorPentatonic', tier: 'bronze' },
    intro: [
      'The blues scale is the minor pentatonic with one extra note, the flat fifth, tucked in between the fourth and the fifth. In A it is A, C, D, E♭, E, G. The E♭ is the blue note: it leans on the E just above it, and players bend into it and out of it.',
      'Blues chords are dominant sevenths, so the tune is often a minor scale played over major chords. That clash is the sound. You will hear it for yourself over A7, D7 and E7.',
    ],
    firstSteps: [
      {
        spec: { kind: 'scale', key: 'Am', scale: 'blues' },
        instruction:
          'A blues: A, C, D, E♭, E, G, A. You know the minor pentatonic already; the new note is the E♭, a half step below E. Linger on it a little.',
      },
      {
        spec: { kind: 'scale', key: 'Am', scale: 'blues', direction: 'updown' },
        instruction: 'Up and back down. The three notes in a row, D, E♭ and E, are the heart of it.',
      },
      {
        spec: { kind: 'progression', key: 'A', numerals: ['I7', 'IV7', 'I7', 'V7'], repeat: 2 },
        instruction:
          'A7, D7, A7, E7: every chord a dominant seventh. This is the skeleton of the twelve-bar blues, in four chords instead of twelve.',
      },
      {
        spec: {
          kind: 'melody',
          key: 'Am',
          title: 'A blues lick',
          tokens: '1/q b3/q 4/q b5/q | 5/h b3/q 1/q | 4/q 4/q b3/q 1/q | b7_/h 1/h',
          chords: ['I7', 'IV7', 'I7', 'V7'],
        },
        instruction:
          'A lick over A7, D7, A7 and E7. The C against the A7 chord, which has a C♯, is the blues clash. Let it rub; that is the sound you are after.',
      },
      {
        spec: { kind: 'scale', key: 'Em', scale: 'blues' },
        instruction: 'E blues: E, G, A, B♭, B, D, E. The blue note is the B♭.',
      },
    ],
  },
  'whole-tone': {
    title: 'The whole-tone scale',
    unlock: { mission: 'W.5' },
    intro: [
      'The whole-tone scale has six notes, each a whole step from the last, so it has no half steps and no pull towards any note. You met it on the way through the Wonder path; here you will play it as a scale, from every note.',
      'It is the sound of dreams and spells, and it has a curious property: there are only two of them. Start on any of the six notes of a whole-tone scale and you play the same scale again, which makes this a short sweep to learn, though twelve to play.',
    ],
    firstSteps: [
      {
        spec: { kind: 'scale', key: 'C', scale: 'wholeTone' },
        instruction:
          'C whole-tone: C, D, E, F♯, G♯, B♭, C. Six notes, each one a whole step on from the last. There is no leading note, so nothing sounds like home.',
      },
      {
        spec: { kind: 'scale', key: 'C', scale: 'wholeTone', direction: 'updown' },
        instruction:
          'Up and back down. It is the same six notes both ways, and it feels the same in both directions.',
      },
      {
        spec: { kind: 'scale', key: 'D', scale: 'wholeTone' },
        instruction:
          'D whole-tone: D, E, F♯, G♯, A♯, C. These are exactly the notes of the C scale, started from the second note. Start anywhere on one and you are on the same scale.',
      },
      {
        spec: { kind: 'scale', key: 'Db', scale: 'wholeTone' },
        instruction:
          'D♭ whole-tone: D♭, E♭, F, G, A, B. The other one, made of all the notes that the first leaves out. Those two are the only whole-tone scales there are.',
      },
    ],
  },
  octatonic: {
    title: 'The octatonic scale',
    unlock: { mission: 'T.3' },
    intro: [
      'The octatonic scale alternates whole step, half step, whole step, half step, and so has eight notes. It is the scale that a diminished seventh chord lives inside, so it is the one to reach for over the shock chords of the Tension path.',
      'Like the diminished seventh, it repeats every minor third. Start on C, E♭, G♭ or A and you play the same notes; there are only three different octatonic scales, and you will find all three here.',
    ],
    firstSteps: [
      {
        spec: { kind: 'scale', key: 'C', scale: 'octatonic' },
        instruction:
          'C octatonic: C, D, E♭, F, G♭, A♭, A, B, C. Whole step, half step, over and over. Your fingers will want to settle into a rhythm of two and one.',
      },
      {
        spec: { kind: 'scale', key: 'C', scale: 'octatonic', direction: 'updown' },
        instruction:
          'Up and back down. Going down, the pattern reads half step, whole step, which is the same scale backwards.',
      },
      {
        spec: { kind: 'scale', key: 'Eb', scale: 'octatonic' },
        instruction:
          'E♭ octatonic: E♭, F, G♭, A♭, A, B, C, D. Exactly the notes of the C scale, a minor third up. The same scale starts on every third note.',
      },
      {
        spec: { kind: 'scale', key: 'Db', scale: 'octatonic' },
        instruction:
          'D♭ octatonic: D♭, E♭, E, G♭, G, A, B♭, C. A different set of notes, the second of the three.',
      },
      {
        spec: { kind: 'chord', root: 'C', quality: 'dim7' },
        instruction:
          'C diminished seventh: C, E♭, G♭, A. Four of the eight notes of the C scale, every other one. The chord lives inside the scale.',
      },
    ],
  },
  'phrygian-dominant': {
    title: 'Phrygian dominant: the Spanish scale',
    unlock: { skill: 'scale.harmonicMinor', tier: 'bronze' },
    intro: [
      'Phrygian dominant is the fifth mode of harmonic minor, and it sounds like flamenco, the Middle East and every desert in the movies. Compared with Phrygian it has a major third, so the chord on its first note is major, with a lowered second right above it.',
      'The sound is a major chord that wants to fall a half step. E major to F major and back is the whole idea. If you have played harmonic minor, you already know the notes; this scale just starts on the fifth one.',
    ],
    firstSteps: [
      {
        spec: { kind: 'scale', key: 'Em', scale: 'phrygianDominant' },
        instruction:
          'E Phrygian dominant: E, F, G♯, A, B, C, D, E. Two things differ from E minor: the F is lowered and the G is raised. The step from F to G♯ is the stretch that gives the scale its sound.',
      },
      {
        spec: { kind: 'progression', key: 'Em', numerals: ['I', '♭II', 'I'], repeat: 2 },
        instruction:
          'E major, F major, E major. The same half-step slide you met in Phrygian, but the E chord is major here, with a G♯ in it. Listen to how grand it sounds.',
      },
      {
        spec: {
          kind: 'melody',
          key: 'Em',
          title: 'A Spanish tune',
          tokens: '1/q b2/q #3/q b2/q | 1/h 7/h | 5/q 6/q 5/q #3/q | 1/w',
          chords: ['I', '♭II', 'I', 'I'],
        },
        instruction:
          'A short tune over E major and F major. The F, the lowered second, tugs at the E in every phrase; the G♯ is the third of the home chord.',
      },
      {
        spec: { kind: 'scale', key: 'Am', scale: 'phrygianDominant' },
        instruction:
          'A Phrygian dominant: A, B♭, C♯, D, E, F, G, A. The B♭ is the lowered second, the C♯ the raised third.',
      },
    ],
  },
}

function scaleQuest(id: string): Quest {
  const def = SCALE_SWEEPS.find((s) => s.id === id)
  const text = SCALE_TEXT[id]
  if (!def || !text) throw new Error(`Unknown scale ${id}`)
  return {
    id: `O.${id}`,
    title: text.title,
    minutes: 20,
    intro: text.intro,
    goal: { kind: 'sweep', concept: def.concept, keys: def.keys },
    firstSteps: text.firstSteps,
    unlock: text.unlock,
  }
}

/** The chord collection's quests, written once: the sweeps and the families share the shape of their text. */
interface ChordText {
  title: string
  unlock: Rule
  intro: string[]
  firstSteps: MissionItem[]
}

const CHORD_SWEEP_TEXT: Record<string, ChordText> = {
  augmented: {
    title: 'Augmented triads on every note',
    unlock: { skill: 'triad.major', tier: 'bronze', keys: 3 },
    intro: [
      'An augmented triad is a major triad with its top note pushed up a half step: C, E and G♯. Two major thirds stacked leave a gap that does not settle, which is the floating sound you met in the whole-tone scale.',
      'It has an odd property that makes the sweep shorter than it looks: C, E and A♭ augmented are the same three keys, so there are only four different augmented chords. Your hands learn four shapes; Keyline asks you to name them on every root.',
    ],
    firstSteps: [
      {
        spec: { kind: 'chord', root: 'C', quality: 'aug' },
        instruction:
          'C augmented: C, E and G♯. Play a C major chord, then push the top note up a half step. Hold it and hear it hang.',
      },
      {
        spec: { kind: 'chords', roots: ['C', 'E', 'Ab'], qualities: ['aug'], count: 6 },
        instruction:
          'C, E and A♭ augmented: the same three keys under three different names. Notice that your hand does not move.',
      },
      {
        spec: { kind: 'chords', roots: ['D', 'Gb', 'Bb'], qualities: ['aug'], count: 6 },
        instruction:
          'D, G♭ and B♭ augmented, the second of the four. Build each one as a major triad and lift the fifth.',
      },
    ],
  },
  'diminished-seventh': {
    title: 'Diminished sevenths on every note',
    unlock: { skill: 'chord.dom7', tier: 'bronze' },
    intro: [
      'The diminished seventh stacks three minor thirds, and every note is the same distance from the next. That is why it sounds like a trapdoor: nothing in it says which note is home, so it can resolve almost anywhere.',
      'There are only three different diminished sevenths, and each one has four names. This sweep plays it on all twelve roots, and you will find yourself recognising the same four keys by their shape.',
    ],
    firstSteps: [
      {
        spec: { kind: 'chord', root: 'C', quality: 'dim7' },
        instruction:
          'C diminished seventh: C, E♭, G♭ and A. Three equal steps of three half steps. Your hand makes an even, slightly stretched shape.',
      },
      {
        spec: { kind: 'chords', roots: ['C', 'Eb', 'Gb', 'A'], qualities: ['dim7'], count: 8 },
        instruction:
          'C, E♭, G♭ and A diminished sevenths: one chord with four names. The notes do not change, only what Keyline calls them.',
      },
      {
        spec: { kind: 'chords', roots: ['Db', 'D'], qualities: ['dim7'], count: 6 },
        instruction: 'D♭ and D diminished sevenths: the other two. Slide the shape up a half step each time.',
      },
    ],
  },
  'half-diminished': {
    title: 'Half-diminished sevenths on every note',
    unlock: { skill: 'chord.dom7', tier: 'bronze' },
    intro: [
      'A half-diminished seventh is a diminished triad with a minor seventh on top: B, D, F and A. Compared with the fully diminished chord, its top note is a whole step higher, so the chord is softer and sadder, with less shock in it.',
      'It is the ii chord of every minor key and the vii chord of every major one, which makes it the usual first step in a minor ii–V–i. This sweep plays it on all twelve roots.',
    ],
    firstSteps: [
      {
        spec: { kind: 'chord', root: 'B', quality: 'm7b5' },
        instruction:
          'B half-diminished: B, D, F and A. It is the chord on the seventh note of C major, and the only seventh chord of that key built that way.',
      },
      {
        spec: { kind: 'chords', roots: ['B', 'E', 'A'], qualities: ['m7b5'], count: 6 },
        instruction:
          'B, E and A half-diminished. Each is a minor seventh chord with its fifth lowered: the middle note of the shape drops by one key.',
      },
      {
        spec: { kind: 'progression', key: 'Am', numerals: ['iiø7', 'V7', 'i'], repeat: 2 },
        instruction:
          'B half-diminished, E7, A minor: the minor ii–V–i. The half-diminished chord leans on the dominant, which then leans home.',
      },
    ],
  },
}

const CHORD_SET_TEXT: Record<string, ChordText> = {
  ninths: {
    title: 'Ninths',
    unlock: { skill: 'chord.dom7', tier: 'bronze' },
    intro: [
      'Take a seventh chord and add the ninth on top, the second note of the scale an octave up, and you have a ninth chord. It sounds softer and more spread out than the seventh underneath, which is why it is the sound of soul, jazz and a lot of gentle film writing.',
      'There are three to collect: major ninth, dominant ninth and minor ninth. The letters tell you which seventh sits underneath. Play each on C, F and G.',
    ],
    firstSteps: [
      {
        spec: { kind: 'chord', root: 'C', quality: 'maj9' },
        instruction:
          'C major ninth: C, E, G, B and D. A major seventh chord with the D on top. Press all five and listen to how calm it is.',
      },
      {
        spec: { kind: 'chord', root: 'G', quality: 'dom9' },
        instruction:
          'G ninth: G, B, D, F and A. A G7 with the A added. It still pulls towards C, but more gently.',
      },
      {
        spec: { kind: 'chord', root: 'C', quality: 'm9' },
        instruction:
          'C minor ninth: C, E♭, G, B♭ and D. The same shape as the major ninth, with the third and seventh lowered.',
      },
      {
        spec: {
          kind: 'chords',
          roots: ['C', 'F', 'G'],
          qualities: ['maj9', 'dom9', 'm9'],
          count: 9,
        },
        instruction: 'All three on C, F and G, in any order. Name the seventh underneath before you play.',
      },
    ],
  },
  elevenths: {
    title: 'Elevenths',
    unlock: { skill: 'chord.dom9', tier: 'bronze' },
    intro: [
      'An eleventh chord adds the fourth of the scale, an octave up, to a ninth chord. In a major or dominant chord that fourth rubs against the major third, so a dominant eleventh is played without its third and sounds like a sus chord with a seventh and a ninth.',
      'A minor eleventh has no such clash, because its third is already minor. It is the most atmospheric of the extended chords, and the one that turns up most often in ambient film writing. Collect both, on C, F and G.',
    ],
    firstSteps: [
      {
        spec: { kind: 'chord', root: 'C', quality: 'm11' },
        instruction:
          'C minor eleven: C, E♭, G, B♭, D and F. A minor ninth with the F on top. It needs two hands, one for the bottom three notes and one for the top three.',
      },
      {
        spec: { kind: 'chord', root: 'G', quality: 'dom11' },
        instruction:
          'G eleven: G, D, F, A and C, with no third. The B is missing on purpose, because it would clash with the C.',
      },
      {
        spec: { kind: 'chords', roots: ['C', 'F', 'G'], qualities: ['dom11', 'm11'], count: 6 },
        instruction: 'Both on C, F and G. Look for the same shape each time, wherever it starts.',
      },
    ],
  },
  thirteenths: {
    title: 'Thirteenths',
    unlock: { skill: 'chord.dom9', tier: 'bronze' },
    intro: [
      'A thirteenth chord adds the sixth of the scale, an octave up, to a ninth chord. In theory it has all seven notes; in practice you play the root, the third, the seventh, the ninth and the thirteenth, and leave out the fifth.',
      'The thirteenth is the same note as the sixth, but the seventh underneath makes it a richer, more grown-up sound than a sixth chord. It is the big dominant sound of jazz. Collect the major, dominant and minor versions on C, F and G.',
    ],
    firstSteps: [
      {
        spec: { kind: 'chord', root: 'C', quality: 'dom13' },
        instruction:
          'C thirteen: C, E, B♭, D and A. Root, third, seventh, ninth and thirteenth, with no fifth. Spread across both hands it sounds enormous.',
      },
      {
        spec: { kind: 'chord', root: 'C', quality: 'maj13' },
        instruction: 'C major thirteen: C, E, B, D and A. The B is natural this time, so it is sweeter.',
      },
      {
        spec: { kind: 'chord', root: 'C', quality: 'm13' },
        instruction: 'C minor thirteen: C, E♭, B♭, D and A. The third drops to E♭, and the rest stays.',
      },
      {
        spec: {
          kind: 'chords',
          roots: ['C', 'F', 'G'],
          qualities: ['maj13', 'dom13', 'm13'],
          count: 9,
        },
        instruction:
          'All three on C, F and G. On a small keyboard Keyline may turn the chord upside down to fit; the notes are the same.',
      },
    ],
  },
  altered: {
    title: 'Altered dominants',
    unlock: { skill: 'chord.dom7', tier: 'bronze' },
    intro: [
      'An altered dominant is a dominant seventh with its fifth or ninth nudged by a half step. The change adds tension, so the chord pulls even harder towards the chord it leads to. Jazz turnarounds and a lot of tense film harmony are made of them.',
      'There are four to collect: seven flat nine, seven sharp nine, seven sharp five and seven flat five. Play each on C, F and G, and listen for what the altered note does to the pull.',
    ],
    firstSteps: [
      {
        spec: { kind: 'chord', root: 'G', quality: 'dom7b9' },
        instruction:
          'G seven flat nine: G, B, D, F and A♭. A G7 with an A♭ on top, a half step above the root. It is dark and tense.',
      },
      {
        spec: { kind: 'chord', root: 'G', quality: 'dom7s9' },
        instruction:
          'G seven sharp nine: G, B, D, F and A♯. The A♯ sits next to the B, so the major and minor thirds are heard together. This is the Hendrix chord.',
      },
      {
        spec: { kind: 'chords', roots: ['G'], qualities: ['dom7s5', 'dom7b5'], count: 4 },
        instruction:
          'G seven sharp five (G, B, D♯, F) and seven flat five (G, B, D♭, F): the fifth moves up or down a half step. Compare the two.',
      },
      {
        spec: {
          kind: 'chords',
          roots: ['C', 'F', 'G'],
          qualities: ['dom7b9', 'dom7s9', 'dom7s5', 'dom7b5'],
          count: 8,
        },
        instruction: 'All four on C, F and G. Say what has moved before you play it.',
      },
    ],
  },
  quartal: {
    title: 'Quartal voicings',
    unlock: { skill: 'chord.sus4', tier: 'bronze' },
    intro: [
      'Most chords are built from thirds. A quartal chord is built from fourths instead: C, F and B♭, each a perfect fourth above the last. With no third in it, it is neither major nor minor, and it hangs in the air.',
      'It is the signature sound of modern jazz piano and of a lot of open, ambient film music. Every gap is the same size, so one hand shape slides up and down the keyboard. Collect the three-note and four-note versions on C, F and G.',
    ],
    firstSteps: [
      {
        spec: { kind: 'chord', root: 'C', quality: 'quartal3' },
        instruction:
          'C, F and B♭: two perfect fourths stacked. Fingers 1, 2 and 4 or 5 make an easy shape. There is no third, so listen to how open it feels.',
      },
      {
        spec: { kind: 'chord', root: 'C', quality: 'quartal4' },
        instruction: 'Add one more fourth on top: C, F, B♭ and E♭. Four notes, three gaps, the same size.',
      },
      {
        spec: { kind: 'chords', roots: ['C', 'F', 'G'], qualities: ['quartal3', 'quartal4'], count: 6 },
        instruction: 'Both on C, F and G. Keep the hand shape and let it slide.',
      },
    ],
  },
  polychords: {
    title: 'Polychords',
    unlock: { skill: 'triad.major', tier: 'bronze', keys: 3 },
    intro: [
      'A polychord is two chords played at once, one over the other, usually a triad in each hand. Written D|C, it means a D major chord over a C major chord. Each triad is simple; together they sound dense and bright.',
      'There are three to collect, each with a lower C major chord. The second chord is a whole step above, then the flat seventh, then a tritone. The last is the pair Stravinsky put into *Petrushka*, and it is still the sound of magic and menace in a film.',
    ],
    firstSteps: [
      {
        spec: { kind: 'chord', root: 'C', quality: 'polyWhole' },
        instruction:
          'D major over C major: C, E and G in the left hand, D, F♯ and A in the right. Play the lower chord first, then add the upper.',
      },
      {
        spec: { kind: 'chord', root: 'C', quality: 'polyFlat7' },
        instruction:
          'B♭ major over C major: C, E, G, B♭, D and F. This is the easy one to hear, because both chords belong to F major with the C on the bottom. It sounds like C eleven with colour.',
      },
      {
        spec: { kind: 'chord', root: 'C', quality: 'polyTritone' },
        instruction:
          'F♯ major over C major: the Petrushka chord. The two chords have no notes in common and a tritone between their roots, so the sound is wild.',
      },
      {
        spec: {
          kind: 'chords',
          roots: ['C', 'F', 'G'],
          qualities: ['polyWhole', 'polyFlat7', 'polyTritone'],
          count: 9,
        },
        instruction:
          'All three over C, F and G. Think of two triads, one in each hand, and put them down together.',
      },
    ],
  },
}

function chordSweep(id: string): Quest {
  const def = CHORD_SWEEPS.find((s) => s.id === id)
  const text = CHORD_SWEEP_TEXT[id]
  if (!def || !text) throw new Error(`Unknown chord sweep ${id}`)
  return {
    id: `C.${id}`,
    title: text.title,
    minutes: 15,
    intro: text.intro,
    goal: { kind: 'sweep', concept: def.concept, keys: def.keys },
    firstSteps: text.firstSteps,
    unlock: text.unlock,
  }
}

function chordSet(id: string): Quest {
  const def = CHORD_SETS.find((s) => s.id === id)
  const text = CHORD_SET_TEXT[id]
  if (!def || !text) throw new Error(`Unknown chord set ${id}`)
  return {
    id: `C.${id}`,
    title: text.title,
    minutes: 15,
    intro: text.intro,
    goal: {
      kind: 'set',
      unit: ['chord', 'chords'],
      skills: chordSetSkills(def).map((skill) => {
        const [concept = '', root = ''] = skill.split('@')
        return { skill, label: chordSymbol({ root: parseNote(root), quality: concept.slice(6) as Quality }) }
      }),
    },
    firstSteps: text.firstSteps,
    unlock: text.unlock,
  }
}

/** The harmony lab (docs/03 §6): chromatic chords and key changes, each a sweep or a small set. */
interface LabText {
  /** Deep Theory chapters behind it. */
  theory: string[]
  title: string
  unlock: Rule
  intro: string[]
  firstSteps: MissionItem[]
}

const prog = (key: string, numerals: string[], repeat = 2) =>
  ({ kind: 'progression', key, numerals, repeat }) as const

const LAB_SWEEP_TEXT: Record<string, LabText> = {
  'secondary-dominants': {
    theory: ['dt.v1-05.10'],
    title: 'Secondary dominants',
    unlock: { mission: 'D.3' },
    intro: [
      'Every chord in a key can have its own dominant seventh: the chord that would lead to it if it were home. Borrow that chord and the music leans hard towards its target for a moment, without leaving the key. A secondary dominant is written as the chord it is and the chord it points at: V7/V is the dominant of V.',
      'You met them in the Drama path with plain numerals. Here they get their proper names, and the sweep takes the most useful one, V7/V, round every key. In C that is D7 leading to G7, and the F♯ in it is the note that gives the lean.',
    ],
    firstSteps: [
      {
        spec: prog('C', ['I', 'V7/V', 'V7', 'I']),
        instruction:
          'C, D7, G7, C. D7 is the dominant of G: it contains the F♯ that a G chord would hear as its leading note. The F♯ is not in C major, so listen for it.',
      },
      {
        spec: prog('C', ['I', 'V7/ii', 'ii', 'V7', 'I']),
        instruction: 'C, A7, D minor, G7, C. A7 is V7/ii, the dominant of D minor. The C♯ in it rises to D.',
      },
      {
        spec: prog('C', ['I', 'V7/vi', 'vi', 'V7', 'I']),
        instruction:
          'C, E7, A minor, G7, C. E7 is V7/vi, and its G♯ rises to A. This one is in nearly every ballad.',
      },
      {
        spec: prog('C', ['I', 'vii°7/V', 'V7', 'I']),
        instruction:
          'C, F♯ diminished seventh, G7, C. The diminished chord is vii°7/V, a leading-note chord that points at G the way D7 does, but with the shock of a diminished sound.',
      },
      {
        spec: prog('G', ['I', 'V7/V', 'V7', 'I']),
        instruction: 'The same in G: G, A7, D7, G. The numerals are the same in every key.',
      },
    ],
  },
  'tritone-substitution': {
    theory: ['dt.v1-05.12'],
    title: 'Tritone substitution',
    unlock: { skill: 'progression.ii7-V7-Imaj7', tier: 'bronze', keys: 2 },
    intro: [
      'The dominant seventh in a ii–V–I can be swapped for the dominant seventh a tritone away. In C, G7 becomes D♭7. The two chords share the same two important notes, B and F in one, and F and C♭ (which is B) in the other, so the swap leaves the sound of the pull intact and changes everything else.',
      'The bass now slides down a half step to the tonic instead of jumping up a fourth, which is the smooth chromatic line behind a great deal of jazz and film writing. This sweep plays ii7–♭II7–Imaj7 round every key.',
    ],
    firstSteps: [
      {
        spec: prog('C', ['ii7', 'V7', 'Imaj7']),
        instruction:
          'The ordinary ii–V–I first: D minor seven, G7, C major seven. Remember how the G7 sounds.',
      },
      {
        spec: prog('C', ['ii7', '♭II7', 'Imaj7']),
        instruction:
          'Now swap the G7 for D♭7: D minor seven, D♭7, C major seven. The D♭ in the bass falls to C by a half step, and the F in the chord stays put. It sounds smoother, and a little jazzier.',
      },
      {
        spec: prog('F', ['ii7', '♭II7', 'Imaj7']),
        instruction: 'In F: G minor seven, G♭7, F major seven.',
      },
      {
        spec: prog('G', ['ii7', 'subV7', 'Imaj7']),
        instruction:
          'In G: A minor seven, then the substitute for D7, which is A♭7, then G major seven. Keyline calls the substitute subV7; ♭II7 means exactly the same chord.',
      },
    ],
  },
  neapolitan: {
    theory: ['dt.v1-05.13'],
    title: 'The Neapolitan sixth',
    unlock: { skill: 'progression.i-iv-V-i', tier: 'bronze' },
    intro: [
      'The Neapolitan chord is a major chord built on the lowered second note of the scale, played in first inversion, which is why it is written N6. In A minor it is B♭, D and F, with the D at the bottom. It stands in for the iv before the dominant.',
      'It has the dark, pleading sound of an old opera, and film scores still use it for grief and for dread. The half step between its root and the tonic is the ache. This sweep plays i–N6–V–i in every minor key.',
    ],
    firstSteps: [
      {
        spec: prog('Am', ['i', 'iv', 'V', 'i']),
        instruction:
          'A minor, D minor, E major, A minor. The ordinary pre-dominant first, so you can hear what the N6 replaces.',
      },
      {
        spec: prog('Am', ['i', 'N6', 'V', 'i']),
        instruction:
          'A minor, B♭ major over D, E major, A minor. The B♭ chord is in first inversion, D at the bottom. Hear how the B♭ leans on the A, then falls to the E.',
      },
      {
        spec: prog('Em', ['i', 'N6', 'V', 'i']),
        instruction: 'In E minor: E minor, F major over A, B major, E minor.',
      },
      {
        spec: prog('Dm', ['i', 'N6', 'V', 'i']),
        instruction: 'In D minor: D minor, E♭ major over G, A major, D minor.',
      },
    ],
  },
  'augmented-sixth': {
    theory: ['dt.v1-05.14'],
    title: 'Augmented sixths',
    unlock: { skill: 'progression.i-N6-V-i', tier: 'bronze' },
    intro: [
      'An augmented sixth chord has the lowered sixth of the key in the bass and the raised fourth above it, an augmented sixth apart. In A minor that is F and D♯. The two notes pull outwards, F down and D♯ up, and meet on E, the dominant.',
      'There are three flavours. The Italian has only those two notes and an A between them; add a C and you have the German; add a B and you have the French. All three lead into V with great force. This sweep plays the German in every minor key.',
    ],
    firstSteps: [
      {
        spec: prog('Am', ['i', 'It+6', 'V', 'i']),
        instruction:
          'A minor, Italian sixth, E major, A minor. The Italian sixth is F, A and D♯. Feel the F fall to E and the D♯ rise to E.',
      },
      {
        spec: prog('Am', ['i', 'Ger+6', 'V', 'i']),
        instruction:
          'The German sixth adds a C: F, A, C and D♯. It sounds like a dominant seventh, but it is spelled differently and goes somewhere else.',
      },
      {
        spec: prog('Am', ['i', 'Fr+6', 'V', 'i']),
        instruction:
          'The French sixth adds a B instead: F, A, B and D♯. It is the odd one out, with a tritone inside.',
      },
      {
        spec: prog('Em', ['i', 'Ger+6', 'V', 'i']),
        instruction: 'The German sixth in E minor: C, E, G and A♯, then B major, then E minor.',
      },
    ],
  },
}

const LAB_SET_TEXT: Record<string, LabText> = {
  modulation: {
    theory: ['dt.v1-05.17', 'dt.v1-05.10'],
    title: 'Modulation',
    unlock: { skill: 'diatonic.triads', tier: 'bronze', keys: 3 },
    intro: [
      'Modulating means moving to a new key so that the music has a new home. The smoothest way is through a pivot chord: one chord that belongs to both keys, which the ear hears first in the old key and then in the new one. Everything after it is in the new key.',
      'There are five to play, all starting in C. Four of them use a pivot, to the dominant, the subdominant, the relative minor and the parallel minor. The fifth is the pop key change, with no pivot at all. A step in another key is shown as the key and the numeral, so G:ii is the ii chord of G major.',
    ],
    firstSteps: [
      {
        spec: prog('C', MODULATIONS[0]?.numerals ?? [], 1),
        instruction:
          'To G, through A minor. A minor is vi in C and ii in G: the pivot. After it the music is in G: A minor, D7, G.',
      },
      {
        spec: prog('C', MODULATIONS[2]?.numerals ?? [], 1),
        instruction:
          'To A minor. F is IV in C and ♭VI in A minor, so it is the pivot. Then E7, the dominant of A minor, and A minor itself.',
      },
      {
        spec: prog('C', MODULATIONS[4]?.numerals ?? [], 1),
        instruction:
          'A direct lift with no pivot: C, G7, then A7 and D, a whole step up. Both keys are fully there, and the join is the surprise.',
      },
    ],
  },
  reharmonising: {
    theory: ['dt.v1-05.18', 'dt.v1-05.12'],
    title: 'Reharmonising a melody',
    unlock: {
      all: [
        { skill: 'progression.I-V7/V-V7-I', tier: 'bronze' },
        { skill: 'progression.ii7-♭II7-Imaj7', tier: 'bronze' },
      ],
    },
    intro: [
      'Reharmonising means keeping the tune and changing the chords under it. The melody notes stay exactly where they are, but a different chord changes what they mean, so the same four bars can sound plain, yearning or jazzy.',
      'You will play one tune in C three times: over the plain chords, with a secondary dominant in the second bar, and with a tritone substitute in the third. The tune is unchanged each time, and your ears do the comparing.',
    ],
    firstSteps: [
      {
        spec: {
          kind: 'melody',
          key: 'C',
          title: 'The tune, plain',
          tokens: '3/q 5/q 1^/h | 6/q 1^/q 6/h | 4/q 7/q 4/h | 3/q 2/q 1/h',
          chords: REHARMONISATIONS[0]?.numerals ?? [],
        },
        instruction:
          'The tune over C, F, G7 and C. Every melody note belongs to its chord or passes to one. This is the plain version.',
      },
      {
        spec: {
          kind: 'melody',
          key: 'C',
          title: 'The tune, with a secondary dominant',
          tokens: '3/q 5/q 1^/h | 6/q 1^/q 6/h | 4/q 7/q 4/h | 3/q 2/q 1/h',
          chords: REHARMONISATIONS[1]?.numerals ?? [],
        },
        instruction:
          'The same notes, with D7 under the second bar instead of F. The A and C of the tune are in both chords, so nothing in your right hand changes; only the chord underneath does.',
      },
      {
        spec: {
          kind: 'melody',
          key: 'C',
          title: 'The tune, with a tritone substitute',
          tokens: '3/q 5/q 1^/h | 6/q 1^/q 6/h | 4/q 7/q 4/h | 3/q 2/q 1/h',
          chords: REHARMONISATIONS[2]?.numerals ?? [],
        },
        instruction:
          'Now D♭7 under the third bar instead of G7. The F and B of the tune are both in it, with the B spelled as C♭, so the same notes sound jazzier.',
      },
    ],
  },
}

function labSweep(id: string): Quest {
  const def = HARMONY_SWEEPS.find((s) => s.id === id)
  const text = LAB_SWEEP_TEXT[id]
  if (!def || !text) throw new Error(`Unknown harmony sweep ${id}`)
  return {
    id: `H.${id}`,
    title: text.title,
    minutes: 20,
    intro: text.intro,
    goal: { kind: 'sweep', concept: def.concept, keys: def.keys },
    firstSteps: text.firstSteps,
    theory: text.theory,
    unlock: text.unlock,
  }
}

const LAB_SET_LABELS: Record<string, string[]> = {
  modulation: ['To G', 'To F', 'To A minor', 'To C minor', 'Up to D'],
  reharmonising: ['Plain', 'Secondary', 'Tritone'],
}

function labSet(id: string): Quest {
  const def = HARMONY_SETS.find((s) => s.id === id)
  const text = LAB_SET_TEXT[id]
  if (!def || !text) throw new Error(`Unknown harmony set ${id}`)
  return {
    id: `H.${id}`,
    title: text.title,
    minutes: 15,
    intro: text.intro,
    goal: {
      kind: 'set',
      unit: id === 'modulation' ? ['modulation', 'modulations'] : ['version', 'versions'],
      skills: def.skills.map((skill, i) => ({ skill, label: LAB_SET_LABELS[id]?.[i] ?? skill })),
    },
    firstSteps: text.firstSteps,
    theory: text.theory,
    unlock: text.unlock,
  }
}

/** Ear trials (docs/03 §6): ladders played by ear. Each rung plays six of its kind; the notes appear afterwards. */
interface EarText {
  title: string
  unit: [string, string]
  unlock: Rule
  intro: string[]
  labels: string[]
  firstSteps: MissionItem[]
}

const EAR_TEXT: Record<string, EarText> = {
  intervals: {
    title: 'Interval ladder',
    unit: ['interval', 'intervals'],
    unlock: { mission: '1.8' },
    intro: [
      'Every interval has a sound of its own, and the quickest way to learn it is to attach it to a tune you already know. A perfect fifth is the first leap of Twinkle, Twinkle. A major third is the start of When the Saints Go Marching In. A perfect fourth is Here Comes the Bride, and an octave is the first two notes of Somewhere Over the Rainbow.',
      'The ladder starts with the intervals that are easiest to tell apart and ends with the ones that sound alike. You hear a note and then the note above it, and you play both back. Only once you have played them does Keyline show you what they were.',
    ],
    labels: [
      'octave',
      'perfect 5th',
      'major 3rd',
      'minor 3rd',
      'perfect 4th',
      'major 2nd',
      'major 6th',
      'minor 6th',
      'minor 2nd',
      'minor 7th',
      'major 7th',
      'tritone',
    ],
    firstSteps: [
      {
        spec: { kind: 'interval', intervals: ['P8', 'P5'], count: 4, hidden: true },
        instruction:
          'Two intervals to start with, the octave and the perfect fifth. They are far apart in sound: the octave is the same note again, and the fifth is open and hollow. Listen, then play both notes back.',
      },
      {
        spec: { kind: 'interval', intervals: ['M3', 'm3'], count: 4, hidden: true },
        instruction:
          'Major and minor thirds. The major third is bright, the minor third is darker; the same difference you hear between a major and a minor chord. Sing the top note before you look for it.',
      },
      {
        spec: { kind: 'interval', intervals: ['P4', 'M2', 'M6'], count: 6, hidden: true },
        instruction:
          'A fourth, a second and a sixth. Do not guess; sing the gap in your head and find the key it lands on.',
      },
    ],
  },
  chords: {
    title: 'Chord quality ladder',
    unit: ['chord', 'chords'],
    unlock: { skill: 'triad.major', tier: 'bronze', keys: 3 },
    intro: [
      'A chord has a mood before you know what it is called. Major sounds bright, minor sounds darker, diminished sounds tense and unfinished, and augmented sounds like it is floating. Once you can hear the quality, you can find the notes in a few seconds.',
      'The ladder takes the qualities in the order they are easiest to tell apart: major and minor first, then the odd ones, then the sevenths. You hear a chord, then you play it back. Keyline shows you what it was only afterwards.',
    ],
    labels: [
      'major',
      'minor',
      'diminished',
      'augmented',
      'major 7th',
      'dominant 7th',
      'minor 7th',
      'half-diminished',
      'diminished 7th',
    ],
    firstSteps: [
      {
        spec: {
          kind: 'chords',
          roots: ['C', 'F', 'G'],
          qualities: ['major', 'minor'],
          count: 4,
          hidden: true,
        },
        instruction:
          'Major or minor. Listen for the middle note: it sits a little higher in the bright chord and a little lower in the dark one. Then play it.',
      },
      {
        spec: { kind: 'chords', roots: ['C', 'D', 'G'], qualities: ['dim', 'aug'], count: 4, hidden: true },
        instruction:
          'Diminished or augmented. One collapses inwards and one stretches outwards, and neither wants to stay where it is. Take your time.',
      },
      {
        spec: {
          kind: 'chords',
          roots: ['C', 'F', 'G'],
          qualities: ['maj7', 'dom7', 'm7'],
          count: 6,
          hidden: true,
        },
        instruction:
          'Three sevenths. The major seventh is smooth and dreamy, the dominant seventh leans forward, and the minor seventh is mellow. Listen for the lean.',
      },
    ],
  },
  progressions: {
    title: 'Progression ladder',
    unit: ['progression', 'progressions'],
    unlock: { skill: 'progression.I-V-vi-IV', tier: 'bronze' },
    intro: [
      'Hearing a progression means hearing where the chords go, not what each one is called. I–IV–V–I travels away and comes home. I–V–vi–IV rises, falls and keeps going. ii–V–I leans forward and lands. Learn each by its shape and you can pick them out in any song.',
      'You hear four chords in a known key and play them back. The ladder starts with the four you met in Act II and ends with the minor loops of the epic style.',
    ],
    labels: ['I–IV–V–I', 'I–V–vi–IV', 'vi–IV–I–V', 'ii–V–I', 'i–iv–V–i', 'i–♭VI–♭III–♭VII'],
    firstSteps: [
      {
        spec: {
          kind: 'progression',
          key: 'C',
          numerals: ['I', 'IV', 'V', 'I'],
          beatsPerChord: 2,
          hidden: true,
        },
        instruction:
          'A progression in C. Listen to where it goes: it moves away from home, builds, and then lands. Play the four chords back.',
      },
      {
        spec: {
          kind: 'progression',
          key: 'C',
          numerals: ['I', 'V', 'vi', 'IV'],
          beatsPerChord: 2,
          hidden: true,
        },
        instruction:
          'Another in C. This one never quite lands, which is why it can loop for ever. Hear the minor chord in the third place before you play it.',
      },
      {
        spec: {
          kind: 'progression',
          key: 'Am',
          numerals: ['i', '♭VI', '♭III', '♭VII'],
          beatsPerChord: 2,
          hidden: true,
        },
        instruction:
          'A minor, and the epic loop. Big, dark and determined. The key is A minor, so the first chord is home.',
      },
    ],
  },
  dictation: {
    title: 'Melodic dictation',
    unit: ['phrase', 'phrases'],
    unlock: { skill: 'ear.echo', tier: 'bronze', keys: 2 },
    intro: [
      'Dictation is writing down what you hear, and for a keyboard player that means playing it back. The phrases are short at first and grow: three notes, then four, then more, in major and minor keys, with leaps that get wider.',
      'A trick that works: hear the first note, then find where it sits in the key before you play anything. Is it home, or the third, or the fifth? Everything else is measured from there. The notes appear only after you have played them.',
    ],
    labels: [
      '3 notes in C',
      '4 notes in C',
      '4 notes in A minor',
      '5 notes in G',
      '6 notes in D minor',
      '8 notes in F',
    ],
    firstSteps: [
      {
        spec: { kind: 'echo', key: 'C', length: 3, dictation: true },
        instruction:
          'Three notes in C. Listen for the first one and ask where it is in the key. Then follow the shape: up, down or the same.',
      },
      {
        spec: { kind: 'echo', key: 'C', length: 4, dictation: true },
        instruction: 'Four notes. Hold the whole phrase in your head, and then play it from the first note.',
      },
      {
        spec: { kind: 'echo', key: 'Am', length: 4, maxLeap: 3, dictation: true },
        instruction: 'Four notes in A minor, with a wider leap. Sing it quietly if you can; it helps.',
      },
    ],
  },
}

function earLadder(id: string): Quest {
  const def = EAR_LADDERS.find((l) => l.id === id)
  const text = EAR_TEXT[id]
  if (!def || !text) throw new Error(`Unknown ear ladder ${id}`)
  return {
    id: `E.${id}`,
    title: text.title,
    minutes: 15,
    intro: text.intro,
    goal: {
      kind: 'set',
      unit: text.unit,
      skills: def.skills.map((skill, i) => ({ skill, label: text.labels[i] ?? skill })),
    },
    firstSteps: text.firstSteps,
    unlock: text.unlock,
  }
}

/** Tempo trials (docs/03 §6): a core skill, clean and on the beat, at a ladder of rising tempos. */
const TRIAL_TEXT: Record<string, { title: string; unlock: Rule; intro: string[] }> = {
  'major-scale': {
    title: 'The major scale, up to speed',
    unlock: { skill: 'scale.major', tier: 'bronze' },
    intro: [
      'A scale you can play slowly is one thing; a scale you can play at tempo, clean and on the beat, is the one that lets your fingers do what your head asks. This trial asks for the C major scale, one octave, one note to the beat, from a gentle 60 beats a minute up to a brisk 160.',
      'Every rung is the same scale. All that changes is the speed. Keep your hand loose, let the thumb tuck under without looking, and do not rush: a rung is cleared only when every note is right and lands on the beat. The count-in plays first, so listen to it.',
    ],
  },
  'minor-scale': {
    title: 'The minor scale, up to speed',
    unlock: { skill: 'scale.naturalMinor', tier: 'bronze' },
    intro: [
      'The A natural minor scale is all white keys, so it is the easiest scale to play fast, and the one to find out how fast your hand really goes. One octave, one note to the beat, from 60 beats a minute up to 160.',
      'Notice where you start to tense up. The tempo at which a scale first feels hard is the tempo at which to stay for a while, a little each day, rather than push through. A rung is cleared when every note is right and on the beat.',
    ],
  },
  'chords-of-c': {
    title: 'The chords of C, up to speed',
    unlock: { skill: 'diatonic.triads', tier: 'bronze' },
    intro: [
      'The seven chords of C major, one after another, every two beats, with no wrong notes and every chord on the beat. At 60 beats a minute that is easy; at 120 your hand has to find each shape in half a second.',
      'The trick is to see the next chord before you play the current one. Let your eyes travel ahead of your hands, as a sight-reader does. Each rung asks for every chord, all on the beat.',
    ],
  },
  'pop-loop': {
    title: 'I–V–vi–IV, up to speed',
    unlock: { skill: 'progression.I-V-vi-IV', tier: 'bronze' },
    intro: [
      'The four-chord loop is the one you will play more than any other, so it should come without thinking. Four chords in C, a bar each, played with smooth voice-leading and every chord on the beat, from a relaxed 60 beats a minute up to 120.',
      'At speed the smoothness matters most. If your hand jumps between chords, you will miss the beat; if it moves a little at a time, the tempo takes care of itself.',
    ],
  },
  'epic-loop': {
    title: 'The epic loop, up to speed',
    unlock: { skill: 'progression.i-♭VI-♭III-♭VII', tier: 'bronze' },
    intro: [
      'The loop that carries every trailer: i, ♭VI, ♭III and ♭VII in A minor, a bar each. It sounds best at a driving pace, so this trial takes it from 60 beats a minute up to 120.',
      'In a real cue you would be playing it with a click in your ears and a fader in your hand. Here the count-in is your click: come in on the first beat and stay with it.',
    ],
  },
}

function trial(id: string): Quest {
  const def = TRIALS.find((t) => t.id === id)
  const text = TRIAL_TEXT[id]
  if (!def || !text) throw new Error(`Unknown trial ${id}`)
  return {
    id: `T.${id}`,
    title: text.title,
    minutes: 10,
    intro: text.intro,
    goal: { kind: 'trial', skill: def.skill, rungs: def.rungs },
    unlock: text.unlock,
  }
}

/** The melody library (docs/03 §6): each tune of `melodies.ts` in every key, with its chords. */
function degreeShape(tune: Tune): string {
  // The first three bars are enough to hear the shape (a pick-up bar counts as one). ↓ is an octave down, ↑ up.
  return tune.tokens
    .split('|')
    .slice(0, 3)
    .join(' ')
    .split(/\s+/)
    .filter((t) => t && !t.startsWith('r/'))
    .map((t) => (t.split('/')[0] ?? '').replace(/_/g, '↓').replace(/\^/g, '↑'))
    .join(' ')
}

function tuneQuest(id: string): Quest {
  const def = TUNE_SWEEPS.find((s) => s.id === id)
  const tune = TUNES.find((t) => t.id === id)
  if (!def || !tune) throw new Error(`Unknown tune ${id}`)
  const spec = (key: string) =>
    ({
      kind: 'melody',
      key,
      title: tune.title,
      tokens: tune.tokens,
      chords: tune.chords,
      beatsPerBar: tune.beatsPerBar,
      tune: tune.id,
    }) as const
  return {
    id: `M.${id}`,
    title: tune.title,
    minutes: 20,
    intro: [
      `${tune.title} (${tune.source}) is in the public domain. As a shape, measured in scale degrees, it begins ${degreeShape(tune)}, which is why it can start on any note. ${tune.teaches}`,
      'Sing the numbers first, away from the keyboard. Then play it in C with its chords, and then in a key you have never played it in, working from the shape and not from the notes. That second key is where the tune stops being notes and becomes a shape. The sweep takes it round all twelve.',
    ],
    goal: { kind: 'sweep', concept: def.concept, keys: def.keys },
    firstSteps: [
      {
        spec: spec('C'),
        instruction: `${tune.title} in C, with its chords. Notes that belong to the chord under them are coloured, and the others are passing notes. Sing the degree numbers as you play.`,
      },
      {
        spec: spec('G'),
        instruction: `Now in G. Do not read the note names: play the same shape from the new home note. The numbers are the same, and the fingers move across.`,
      },
    ],
    unlock: { skill: 'melody.degrees', tier: 'bronze', keys: 2 },
  }
}

const WHEEL_LABELS = [
  'C Ionian',
  'D Dorian',
  'E Phrygian',
  'F Lydian',
  'G Mixolydian',
  'A Aeolian',
  'B Locrian',
]

const MODE_WHEEL_QUEST: Quest = {
  id: 'R.wheel',
  title: 'The mode wheel',
  minutes: 12,
  intro: [
    'Play only the white keys, and start on a different one each time: C, D, E, F, G, A, B. You have the seven modes. They are the same seven notes with a different home, and each home gives its own colour. That is the whole idea of modes, and this quest has you play it from end to end.',
    'Take them in order and listen for what moves. Between neighbours only one or two notes change character, but the home note changes everything about how the scale feels.',
  ],
  goal: {
    kind: 'set',
    unit: ['mode', 'modes'],
    skills: MODE_WHEEL.map((skill, i) => ({ skill, label: WHEEL_LABELS[i] ?? skill })),
  },
  unlock: {
    all: MODE_SWEEPS.map((m) => ({ skill: m.concept, tier: 'bronze' as const })),
  },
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
  {
    id: 'modes',
    title: 'Rare modes',
    framing:
      'Dorian and Lydian were colours you could use straight away. These three are rarer: one dark, one easy-going, one unstable. Meet each in a few steps, spread it through every key, and then play the whole wheel of seven.',
    quests: [...MODE_SWEEPS.map((m) => modeQuest(m.id)), MODE_WHEEL_QUEST],
  },
  {
    id: 'scales',
    title: 'Other scales',
    framing:
      'Major and minor cover most of what you will play, but film, jazz, blues and game music reach for scales with a different shape. Each of these is a few guided steps and then a sweep through every key.',
    quests: SCALE_SWEEPS.map((s) => scaleQuest(s.id)),
  },
  {
    id: 'chords',
    title: 'Chord collection',
    framing:
      'The chords of the main course are the ones every chart is made of. These are the rest of the shelf: the ones that add colour, tension or width. Some you will play on every note, others on three roots, and every one of them has a place in film and jazz.',
    quests: [...CHORD_SWEEPS.map((s) => chordSweep(s.id)), ...CHORD_SETS.map((s) => chordSet(s.id))],
  },
  {
    id: 'lab',
    title: 'Harmony lab',
    framing:
      'Past the chords of a key lies the harmony that makes music lean, ache and travel: chords borrowed from other keys, chromatic chords before the dominant, and the moves that carry a piece to a new home. These are the tools of a composer who wants to say something particular.',
    quests: [...HARMONY_SWEEPS.map((s) => labSweep(s.id)), ...HARMONY_SETS.map((s) => labSet(s.id))],
  },
  {
    id: 'ear',
    title: 'Ear trials',
    framing:
      'Hearing is a skill like any other, and it trains the same way: a little every day, in order, with the answer revealed only after you have played. Each ladder starts with what is easiest to tell apart. Nothing is on the lane while the sound plays, so you have only your ears to go on.',
    quests: EAR_LADDERS.map((l) => earLadder(l.id)),
  },
  {
    id: 'trials',
    title: 'Tempo trials',
    framing:
      'Gold is for playing in time, and these are the proving grounds. Each trial takes one core skill and asks for it clean and on the beat at a ladder of tempos, a notch faster each time. A rung is cleared when every note is right and lands inside the timing window. Nothing is lost by failing a rung; you simply go round again.',
    quests: TRIALS.map((t) => trial(t.id)),
  },
  {
    id: 'library',
    title: 'Melody library',
    framing:
      'A melody is a shape, not a list of notes. Learn it in degrees and you have it in every key; learn it as note names and you have it in one. These are tunes in the public domain, each with its chords, to play in all twelve keys and sing as numbers on the way.',
    quests: TUNE_SWEEPS.map((t) => tuneQuest(t.id)),
  },
]
