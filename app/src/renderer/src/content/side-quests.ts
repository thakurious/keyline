import { MODE_SWEEPS, MODE_WHEEL, SCALE_SWEEPS, SWEEPS } from '@shared/quests'
import type { Rule } from '@/engine/unlock'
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
]
