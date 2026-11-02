import type { Act } from './types'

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

export const HARDWARE_BRANCHES: Act[] = [TWO_HANDS]
