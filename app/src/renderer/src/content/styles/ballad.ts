import { CADENCES, FAMILY, PROGRESSIONS } from '@/engine/compose/fantasy'
import type { ScaleName } from '@/engine/music/theory'
import { bass, double, form, pad, theme } from './helpers'
import type { PartTemplate, StylePack } from './types'

const piano: PartTemplate = {
  id: 'piano',
  label: 'Piano',
  instrument: 'steinway',
  role: 'ostinato',
  figure: 'piano-broken',
  level: 2,
}
const harp: PartTemplate = {
  id: 'harp',
  label: 'Harp',
  instrument: 'harp-vsco',
  role: 'ostinato',
  figure: 'harp-slow',
  level: 3,
}

const same = (value: ScaleName) => ({ verse: value, chorus: value, bridge: value })

/** A pop ballad written for piano and strings: a verse, a chorus and a bridge over simple chords. */
export const BALLAD: StylePack = {
  id: 'ballad',
  label: 'Pop ballad',
  blurb: 'Piano and strings under a tune you could sing: verse, chorus and bridge.',
  moods: [
    { id: 'tender', label: 'Tender', blurb: 'Warm and major: a quiet kind of love.' },
    { id: 'bittersweet', label: 'Bittersweet', blurb: 'Minor and wistful: something remembered.' },
    { id: 'hopeful', label: 'Hopeful', blurb: 'A little brighter, with a lift in the chords.' },
  ],
  arcs: {
    tender: {
      3: ['verse', 'chorus', 'bridge'],
      4: ['verse', 'chorus', 'bridge', 'chorus'],
      5: ['verse', 'chorus', 'verse', 'bridge', 'chorus'],
    },
    bittersweet: {
      3: ['verse', 'chorus', 'bridge'],
      4: ['verse', 'chorus', 'bridge', 'chorus'],
      5: ['verse', 'chorus', 'verse', 'bridge', 'chorus'],
    },
    hopeful: {
      3: ['verse', 'chorus', 'bridge'],
      4: ['verse', 'chorus', 'bridge', 'chorus'],
      5: ['verse', 'chorus', 'verse', 'bridge', 'chorus'],
    },
  },
  sceneLabel: { verse: 'Verse', chorus: 'Chorus', bridge: 'Bridge' },
  scaleFor: {
    tender: same('major'),
    bittersweet: { verse: 'aeolian', chorus: 'aeolian', bridge: 'dorian' },
    hopeful: same('mixolydian'),
  },
  hookRhythms: [
    [2, 1, 1],
    [1.5, 0.5, 1, 1],
    [1, 1, 2],
    [1, 0.5, 0.5, 2],
    [1.5, 0.5, 2],
  ],
  family: FAMILY,
  tempo: { tender: [68, 78], bittersweet: [62, 72], hopeful: [74, 86] },
  sceneTempo: { verse: -2, chorus: 2, bridge: 0 },
  progressions: {
    ...PROGRESSIONS,
    major: {
      statement: [
        ['I', 'V', 'vi', 'IV'],
        ['I', 'vi', 'IV', 'V'],
        ['vi', 'IV', 'I', 'V'],
        ['I', 'iii', 'IV', 'V'],
        ['I', 'IV', 'vi', 'V'],
      ],
      contrast: [
        ['vi', 'IV', 'I', 'V'],
        ['IV', 'V', 'iii', 'vi'],
        ['vi', 'V', 'IV', 'V'],
      ],
    },
    minor: {
      statement: [
        ['i', 'bVI', 'bIII', 'bVII'],
        ['i', 'iv', 'bVI', 'bVII'],
        ['i', 'bIII', 'bVII', 'bVI'],
      ],
      contrast: [
        ['bVI', 'bVII', 'i', 'i'],
        ['iv', 'bVI', 'bVII', 'i'],
      ],
    },
  },
  cadences: CADENCES,
  colour: {
    major: {
      V: [
        ['V7', 0.3],
        ['Vsus4', 0.1],
      ],
      IV: [['IVadd9', 0.3]],
      I: [['Iadd9', 0.25]],
      vi: [['vi7', 0.3]],
    },
    lydian: {},
    minor: { i: [['i7', 0.3]], bVI: [['bVImaj7', 0.3]], iv: [['iv7', 0.3]] },
    dorian: { i: [['i7', 0.3]] },
  },
  forms: {
    verse: form({ kind: 'statement', cadence: 'open', energy: 0.35 }),
    chorus: form({ kind: 'statement', cadence: 'close', energy: 0.75 }),
    bridge: form({ kind: 'development', cadence: 'open', energy: 0.5 }),
  },
  parts: {
    verse: [
      theme('cellos'),
      piano,
      pad('string-orchestra', 'Strings', [52, 72], 36),
      bass('basses', 'bass-root', 2),
    ],
    chorus: [
      theme('violins'),
      double('flute-vsco', 0.6),
      piano,
      pad('string-orchestra', 'Strings', [52, 74], 46),
      bass('cellos', 'bass-root-fifth'),
      harp,
      {
        id: 'horns',
        label: 'Horns',
        instrument: 'horn-vsco',
        role: 'pad',
        figure: 'fifths-held',
        minEnergy: 0.7,
        level: 4,
      },
    ],
    bridge: [
      theme('oboe'),
      piano,
      pad('string-orchestra', 'Strings', [52, 72], 40),
      bass('cellos', 'bass-root'),
    ],
  },
  melody: { range: [8, 13], stepShare: [0.55, 0.85] },
}
