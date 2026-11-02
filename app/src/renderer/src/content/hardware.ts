import { TUNES } from './melodies'
import type { Act, MissionItem } from './types'

/**
 * Hardware branches (docs/03 §7): optional missions for a bigger keyboard, listed beside the style paths. Each needs
 * a calibrated keyboard of a certain size and says so on the course map until then. On a smaller keyboard the main
 * missions are untouched: wide voicings are already passes there.
 */

export const TWO_HANDS: Act = {
  id: 201,
  path: 'L',
  hardware: 37,
  title: 'Two Hands',
  framing:
    'Three octaves are enough for a left hand and a right hand to share the keyboard. This branch is the left hand’s first job: a root under every chord, then octaves, then a bass line that walks.',
  missions: [
    {
      id: 'L.1',
      act: 201,
      kind: 'learn',
      title: 'A root under every chord',
      minutes: 12,
      concepts: ['progression.I-IV-V-I'],
      home: 'C',
      apply: ['G', 'F'],
      minKeys: 37,
      unlock: { all: [{ mission: '2.9' }, { minKeys: 37 }] },
      intro: [
        'Until now the chords have been all one hand. The simplest thing a left hand can do is play the root of each chord low down, while the right hand plays the chord above it. The bass note makes the chord sound twice as big, and it tells the listener, more clearly than any chord can, where the harmony is.',
        'You will play I, IV, V and I in C: the right hand has the triad you already know, and the left hand has one note, an octave or so below. Play them at the same moment. If it feels like patting your head and rubbing your stomach, slow down; it passes quickly.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'IV', 'V', 'I'], repeat: 2, bass: 'root' },
          instruction:
            'C, F, G, C, with the root of each chord in the left hand: C, F, G, C. Play the bass note and the triad together. Keep your left hand loose and let the little finger find the note.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'IV', 'V', 'I'], repeat: 2, bass: 'root' },
          instruction: 'In G: G, C, D, G, bass first in your mind, then the chord above it.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', 'IV', 'V', 'I'], repeat: 2, bass: 'root' },
          instruction:
            'In F: F, B♭, C, F. The B♭ in the bass is a black key, so find it by feel against the C.',
        },
      ],
    },
    {
      id: 'L.2',
      act: 201,
      kind: 'drill',
      title: 'Octaves in the left hand',
      minutes: 10,
      concepts: ['orchestration.doubling'],
      home: 'C',
      apply: ['G', 'F'],
      minKeys: 37,
      intro: [
        'A bass note on its own is thin; the same note an octave lower makes it a foundation. Bass octaves are one of the oldest left-hand habits, and they are the sound of a piano holding up a whole band.',
        'Play each note together with the one an octave below it, thumb on the upper note and little finger on the lower. Keep the hand open and the wrist loose, and lift between notes rather than pressing through them.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'A bass line in octaves, C',
            tokens: '1/h 5/h | 4/h 5/h | 1/w',
            register: 48,
            double: 'down',
          },
          instruction:
            'A bass line in C: C, G, F, G, C, each note with its octave below. Take it slowly and make the two notes land together.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'G',
            title: 'A bass line in octaves, G',
            tokens: '1/h 5/h | 4/h 5/h | 1/w',
            register: 55,
            double: 'down',
          },
          instruction:
            'The same line in G. The shape of your hand stays the same; only the starting note changes.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'F',
            title: 'A bass line in octaves, F',
            tokens: '1/h 5/h | 4/h 5/h | 1/w',
            register: 53,
            double: 'down',
          },
          instruction: 'And in F, with a black key under the fourth note. Let your thumb find it.',
        },
      ],
    },
    {
      id: 'L.3',
      act: 201,
      kind: 'drill',
      title: 'Both hands through I–V–vi–IV',
      minutes: 14,
      concepts: ['progression.I-V-vi-IV'],
      home: 'C',
      apply: ['G', 'F', 'D'],
      minKeys: 37,
      intro: [
        'The four-chord loop you met in Act II, with a left hand under it. The right hand moves as little as it can, the way you learned; the left hand moves more, because the roots are a long way apart. The tune of the bass is C, G, A, F, and it is worth hearing on its own before you play it with the chords.',
        'Take each key slowly. When both hands are right, speed up a little, and notice that it is the left hand that sets the tempo.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'V', 'vi', 'IV'], repeat: 2, bass: 'root' },
          instruction:
            'C, G, A minor, F, with the roots in the left hand. Right hand close together, left hand reaching.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'V', 'vi', 'IV'], repeat: 2, bass: 'root' },
          instruction: 'In G: G, D, E minor, C. The bass climbs from G to D, then steps down to E and C.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', 'V', 'vi', 'IV'], repeat: 2, bass: 'root' },
          instruction: 'In F: F, C, D minor, B♭. Watch for the black key under the left hand at the end.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I', 'V', 'vi', 'IV'], repeat: 2, bass: 'root' },
          instruction:
            'In D: D, A, B minor, G. The F♯ and C♯ are in the chords, so let the shapes guide you.',
        },
      ],
    },
    {
      id: 'L.4',
      act: 201,
      kind: 'drill',
      title: 'Both hands in the minor',
      minutes: 14,
      concepts: ['progression.i-iv-V-i', 'progression.i-♭VI-♭III-♭VII'],
      home: 'Am',
      apply: ['Em', 'Dm'],
      minKeys: 37,
      intro: [
        'The minor progressions sound best with a strong bass, which is why film writers put the low strings under them. The left hand carries the roots, the right hand carries the chords, and the minor loop is the one that will make you feel like a composer.',
        'You will play two progressions in A minor, then in E minor and D minor: the cadence i, iv, V, i, and the epic loop i, ♭VI, ♭III, ♭VII.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', 'iv', 'V', 'i'], repeat: 2, bass: 'root' },
          instruction: 'A minor, D minor, E major, A minor, with roots in the left hand.',
        },
        {
          spec: {
            kind: 'progression',
            key: 'Am',
            numerals: ['i', '♭VI', '♭III', '♭VII'],
            repeat: 2,
            bass: 'root',
          },
          instruction:
            'The epic loop: A minor, F, C, G. The bass climbs from F to C and drops to G; let it be heard.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', 'iv', 'V', 'i'], repeat: 2, bass: 'root' },
          instruction: 'In E minor: E minor, A minor, B major, E minor.',
        },
        {
          spec: {
            kind: 'progression',
            key: 'Dm',
            numerals: ['i', '♭VI', '♭III', '♭VII'],
            repeat: 2,
            bass: 'root',
          },
          instruction: 'The epic loop in D minor: D minor, B♭, F, C.',
        },
      ],
    },
    {
      id: 'L.5',
      act: 201,
      kind: 'learn',
      title: 'A bass line that walks',
      minutes: 14,
      concepts: [],
      home: 'C',
      apply: ['G', 'F'],
      minKeys: 37,
      intro: [
        'A bass line does not have to jump from root to root. It can walk: down by step, one note at a time, while the chords above it change. Because the bass is no longer on the root, the chords are written with a slash: C over E, F over A.',
        'The walk you will play falls from the tonic to the fourth: C, B, A, G, F. The chords over it are C, G over B, A minor, C over G, and F. It is one of the most useful things a left hand can learn, and you will hear it in a thousand songs.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'V/7', 'vi', 'I/5', 'IV'], repeat: 2 },
          instruction:
            'C, G over B, A minor, C over G, F. Follow the bass note down: C, B, A, G, F. The right hand barely moves.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'V/7', 'vi', 'I/5', 'IV'], repeat: 2 },
          instruction: 'In G: G, D over F♯, E minor, G over D, C. The bass walks G, F♯, E, D, C.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', 'V/7', 'vi', 'I/5', 'IV'], repeat: 2 },
          instruction: 'In F: F, C over E, D minor, F over C, B♭. The bass walks F, E, D, C, B♭.',
        },
      ],
    },
  ],
}

/** A tune of the library as a sketch: its right hand, and the left hand's accompaniment under it. */
function sketch(
  tune: string,
  key: string,
  pattern: 'block' | 'rock' | 'arpeggio',
  instruction: string,
  extra: Partial<MissionItem> = {},
): MissionItem {
  const t = TUNES.find((x) => x.id === tune)
  if (!t) throw new Error(`Unknown tune ${tune}`)
  return {
    spec: {
      kind: 'sketch',
      key,
      title: `${t.title}, ${pattern === 'block' ? 'block chords' : pattern === 'rock' ? 'a rocking left hand' : 'arpeggios'}`,
      tokens: t.tokens,
      chords: t.chords,
      beatsPerBar: t.beatsPerBar,
      pattern,
    },
    instruction,
    ...extra,
  }
}

export const PIANO_SKETCH: Act = {
  id: 202,
  path: 'K',
  hardware: 61,
  title: 'Piano Sketch',
  framing:
    'With five octaves, one pianist can be a whole band: the tune in the right hand, the harmony in the left. This is how a composer sketches an idea at the piano before it ever sees an orchestra.',
  missions: [
    {
      id: 'K.1',
      act: 202,
      kind: 'learn',
      title: 'A tune over chords',
      minutes: 14,
      concepts: ['sketch.block'],
      home: 'C',
      apply: ['G', 'F'],
      minKeys: 61,
      unlock: { all: [{ mission: '3.C' }, { minKeys: 61 }] },
      intro: [
        'The simplest accompaniment is also the oldest: the left hand plays a chord on the first beat of each bar and lets it ring, while the right hand plays the tune over it. Everything you learned in Acts II and III comes together: the chord under each bar, and the melody above it.',
        'You will play Ode to Joy with a chord for each bar. Where the hands meet, on the first beat, strike them together. Between those moments the right hand has the tune to itself.',
      ],
      items: [
        sketch(
          'ode-to-joy',
          'C',
          'block',
          'Ode to Joy in C. The left hand plays C for three bars and G7 for the fourth, twice through; the right hand plays the tune. Where they meet, they land together.',
        ),
        sketch(
          'ode-to-joy',
          'G',
          'block',
          'The same sketch in G. Both hands have moved to the same degrees of the new key, so the shapes feel familiar.',
        ),
        sketch(
          'ode-to-joy',
          'F',
          'block',
          'And in F, with a B♭ in the right hand and a left hand that moves down a little.',
        ),
      ],
    },
    {
      id: 'K.2',
      act: 202,
      kind: 'learn',
      title: 'The rocking left hand',
      minutes: 14,
      concepts: ['sketch.rock'],
      home: 'C',
      apply: ['G', 'F'],
      minKeys: 61,
      intro: [
        'A chord struck once and left to ring sounds still. If you break it up into its notes and play them one at a time, the chord starts to move. The oldest pattern is the Alberti bass: the lowest note, then the highest, then the middle, then the highest again. It rocks, and it has carried piano music since Mozart.',
        'The left hand now plays one note on every beat, rocking through the chord of the bar, while the right hand carries the tune. Keep the left hand quiet and even; it is the cradle for the tune, not the tune itself.',
      ],
      items: [
        sketch(
          'twinkle',
          'C',
          'rock',
          'Twinkle, twinkle with a rocking left hand: C, G, E, G in the first bar. Keep the left hand soft and steady while the right hand sings.',
        ),
        sketch(
          'twinkle',
          'G',
          'rock',
          'The same rocking pattern in G: G, D, B, D, then the chords of the tune. The pattern never changes; only the notes under it do.',
        ),
        sketch(
          'ode-to-joy',
          'F',
          'rock',
          'Ode to Joy in F with the same left hand. Notice how the rocking makes the tune sound as if it were being sung.',
        ),
      ],
    },
    {
      id: 'K.3',
      act: 202,
      kind: 'learn',
      title: 'Arpeggios under a melody',
      minutes: 14,
      concepts: ['sketch.arpeggio'],
      home: 'C',
      apply: ['G', 'F'],
      minKeys: 61,
      intro: [
        'An arpeggio is a chord played as a rising line, one note at a time. Under a slow tune in three beats to a bar it is the sound of a lullaby or a film cue: root, third, fifth, a bar at a time, with the tune floating above.',
        'Here the left hand plays up through the chord on the three beats of each bar, and the right hand sings the tune. Let the arpeggio flow like a harp. The wrist rolls gently upward, and the thumb stays loose.',
      ],
      items: [
        sketch(
          'amazing-grace',
          'C',
          'arpeggio',
          'Amazing Grace in C. The left hand rises through the chord, one note to a beat, while the right hand sings. The first bar is the pick-up, so the left hand begins with the first full bar.',
        ),
        sketch(
          'amazing-grace',
          'G',
          'arpeggio',
          'The same in G. Keep the arpeggio even and the tune a little louder than the harmony.',
        ),
        sketch(
          'silent-night',
          'F',
          'arpeggio',
          'Silent Night in F, three beats to a bar. The tune lilts above; the arpeggio is a slow, steady pulse underneath.',
        ),
      ],
    },
    {
      id: 'K.4',
      act: 202,
      kind: 'drill',
      title: 'Three ways to play one tune',
      minutes: 12,
      concepts: ['sketch.block', 'sketch.rock', 'sketch.arpeggio'],
      home: 'C',
      minKeys: 61,
      intro: [
        'The same tune and the same chords can be dressed three ways. Block chords are plain and strong. The rocking left hand moves and sings. The arpeggio floats. A pianist picks the one that suits the moment, and a composer sketching a cue tries them all.',
        'Play Ode to Joy in C three times, once in each style, and listen to what changes. The right hand is identical each time; the whole mood comes from the left.',
      ],
      items: [
        sketch('ode-to-joy', 'C', 'block', 'Block chords: strong, plain, ceremonial.'),
        sketch(
          'ode-to-joy',
          'C',
          'rock',
          'The rocking left hand: the same tune sounds as if it were being sung.',
        ),
        sketch('ode-to-joy', 'C', 'arpeggio', 'Arpeggios: lighter, more fluid, more like a harp.'),
      ],
    },
    {
      id: 'K.5',
      act: 202,
      kind: 'learn',
      title: 'Sketching an idea in one take',
      minutes: 15,
      concepts: ['sketch.rock'],
      home: 'D',
      minKeys: 61,
      allowTempo: true,
      intro: [
        'A sketch is a whole idea played from beginning to end, in time, without stopping. It does not have to be perfect, but it has to keep going, because the point is to hear whether the idea works. When a composer plays a theme at the piano for a director, it is one take.',
        'You will play Ode to Joy, tune and accompaniment, at a steady tempo. Wait mode first, so you know what is coming, and then once through with a count-in, and with no stopping if you slip.',
      ],
      items: [
        sketch(
          'ode-to-joy',
          'D',
          'rock',
          'Ode to Joy in D, tune and rocking left hand, in wait mode first. Take it as slowly as you need.',
        ),
        sketch(
          'ode-to-joy',
          'D',
          'rock',
          'Now the take: one count-in, then the whole sketch at 66 beats a minute, both hands, without stopping. If you slip, keep going; the idea matters more than the note.',
          { mode: 'tempo', tempo: 66 },
        ),
      ],
    },
  ],
}

export const HARDWARE_BRANCHES: Act[] = [TWO_HANDS, PIANO_SKETCH]
