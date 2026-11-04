import { bass, double, form, theme } from './helpers'
import type { HarmonyFamily, PartTemplate, StylePack } from './types'

const comp: PartTemplate = {
  id: 'comp',
  label: 'Piano, comping',
  instrument: 'steinway',
  role: 'ostinato',
  figure: 'piano-comp',
  level: 3,
}
const walking = bass('strings-pizz', 'walking-bass', 0, { level: 2 })

const loops = (...ls: string[][]) => ls
const none = {}

/** Jazz in a lounge: swung eighths, a walking bass, comping piano and a vibraphone or saxophone for the tune. */
export const JAZZ: StylePack = {
  id: 'jazz',
  label: 'Jazz lounge',
  blurb: 'A swung head, a saxophone solo and a walking bass, for an orchestral player’s quartet.',
  moods: [
    { id: 'smoky', label: 'Smoky', blurb: 'Dorian and dim: late, low and unhurried.' },
    { id: 'sunny', label: 'Sunny', blurb: 'Major and bright: a Sunday band.' },
    { id: 'midnight', label: 'Midnight', blurb: 'Minor and slow: a last set.' },
  ],
  arcs: {
    smoky: {
      3: ['head', 'solo', 'out'],
      4: ['head', 'solo', 'solo', 'out'],
      5: ['head', 'solo', 'solo', 'head', 'out'],
    },
    sunny: {
      3: ['head', 'solo', 'out'],
      4: ['head', 'solo', 'solo', 'out'],
      5: ['head', 'solo', 'solo', 'head', 'out'],
    },
    midnight: {
      3: ['head', 'solo', 'out'],
      4: ['head', 'solo', 'solo', 'out'],
      5: ['head', 'solo', 'solo', 'head', 'out'],
    },
  },
  sceneLabel: { head: 'The head', solo: 'Solo', out: 'Out chorus' },
  scaleFor: {
    smoky: { head: 'dorian', solo: 'dorian', out: 'dorian' },
    sunny: { head: 'major', solo: 'major', out: 'major' },
    midnight: { head: 'aeolian', solo: 'aeolian', out: 'aeolian' },
  },
  swing: 0.15,
  hookRhythms: [
    [1.5, 0.5, 1, 1],
    [0.5, 1, 0.5, 2],
    [1, 0.5, 0.5, 2],
    [1.5, 0.5, 2],
    [0.5, 0.5, 1, 2],
    [1, 1, 0.5, 0.5, 1],
  ],
  family: { major: 'major', lydian: 'lydian', dorian: 'dorian', aeolian: 'minor' },
  tempo: { smoky: [96, 112], sunny: [112, 132], midnight: [84, 100] },
  sceneTempo: { head: 0, solo: 4, out: -4 },
  progressions: {
    major: {
      statement: loops(
        ['ii7', 'V7', 'Imaj7', 'vi7'],
        ['Imaj7', 'vi7', 'ii7', 'V7'],
        ['iii7', 'vi7', 'ii7', 'V7'],
        ['Imaj7', 'bVIImaj7', 'ii7', 'V7'],
      ),
      contrast: loops(['IVmaj7', 'iii7', 'ii7', 'V7'], ['vi7', 'ii7', 'V7', 'Imaj7']),
    },
    lydian: {
      statement: loops(['Imaj7', 'II7', 'Imaj7', 'vi7'], ['Imaj7', 'II7', 'iii7', 'IVmaj7']),
      contrast: loops(['vi7', 'II7', 'Imaj7', 'V7']),
    },
    dorian: {
      statement: loops(
        ['i7', 'IV7', 'i7', 'bVII7'],
        ['i7', 'IV7', 'bVIImaj7', 'i7'],
        ['i7', 'bVII7', 'IV7', 'i7'],
      ),
      contrast: loops(['bIIImaj7', 'bVII7', 'IV7', 'i7'], ['IV7', 'bVII7', 'i7', 'i7']),
    },
    minor: {
      statement: loops(
        ['i7', 'iv7', 'bVII7', 'bIIImaj7'],
        ['i7', 'bVImaj7', 'iiø', 'V7'],
        ['i7', 'iv7', 'iiø', 'V7'],
      ),
      contrast: loops(['bVImaj7', 'iiø', 'V7', 'i7'], ['iv7', 'bVII7', 'bIIImaj7', 'bVImaj7']),
    },
  } satisfies Record<HarmonyFamily, { statement: string[][]; contrast: string[][] }>,
  cadences: {
    major: {
      open: [['ii7', 'V7']],
      close: [
        ['ii7', 'Imaj7'],
        ['V7', 'Imaj7'],
      ],
    },
    lydian: { open: [['ii7', 'V7']], close: [['V7', 'Imaj7']] },
    dorian: {
      open: [['IV7', 'bVII7']],
      close: [
        ['bVII7', 'i7'],
        ['IV7', 'i7'],
      ],
    },
    minor: {
      open: [['iiø', 'V7']],
      close: [
        ['iiø', 'i7'],
        ['V7', 'i7'],
      ],
    },
  },
  colour: { major: none, lydian: none, dorian: none, minor: none },
  forms: {
    head: form({ kind: 'statement', cadence: 'close', energy: 0.6 }),
    solo: form({ kind: 'development', cadence: 'open', energy: 0.8 }),
    out: form({ kind: 'return', cadence: 'close', energy: 0.5 }),
  },
  parts: {
    head: [theme('vibraphone'), comp, walking],
    solo: [theme('tenor-sax'), comp, walking],
    out: [theme('vibraphone'), double('tenor-sax', 0.4), comp, walking],
  },
  melody: { range: [9, 15], stepShare: [0.45, 0.8] },
}
