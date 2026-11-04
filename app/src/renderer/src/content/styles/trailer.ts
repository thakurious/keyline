import { CADENCES, FAMILY, PROGRESSIONS } from '@/engine/compose/fantasy'
import { bass, double, form, pad, theme } from './helpers'
import type { PartTemplate, Scene, StylePack } from './types'

const piece = (
  instrument: string,
  id: string,
  label: string,
  figure: string,
  role: PartTemplate['role'],
  extra: Partial<PartTemplate> = {},
): PartTemplate => ({
  id,
  label,
  instrument,
  role,
  figure,
  ...extra,
})

const ostinato = piece('strings-spic', 'ostinato', 'Strings, driving', 'ostinato-sixteenths', 'ostinato')
const timpaniBeat = piece('timpani', 'timpani', 'Timpani', 'heartbeat', 'hit')
const timpaniHits = piece('timpani', 'timpani', 'Timpani', 'timpani', 'hit')
const braam = piece('trombone', 'brass', 'Brass', 'braam', 'hit')
const bells = piece('tubular-bells', 'bells', 'Bells', 'bells-hits', 'colour')
const choir = pad('choir', 'Choir', [57, 76], 46)
const strings = pad('string-orchestra', 'Strings', [52, 74], 46, 'strings')

const arc = (...scenes: Scene[]) => ({
  3: scenes.slice(0, 3),
  4: [...scenes.slice(0, 3), 'finale'],
  5: [...scenes.slice(0, 3), 'quiet', 'finale'],
})
const ARC = arc('tension', 'build', 'impact')
const all = (scale: 'aeolian' | 'major' | 'phrygian' | 'dorian' | 'mixolydian') => ({
  tension: scale,
  build: scale,
  impact: scale,
  quiet: scale,
  finale: scale,
})

/** Trailer music: a slow pulse, a build that climbs, brass hits, a full finale. */
export const TRAILER: StylePack = {
  id: 'trailer',
  label: 'Epic trailer',
  blurb: 'A low pulse, a rising build, brass hits and a huge finale: the sound of a trailer.',
  moods: [
    { id: 'epic', label: 'Epic', blurb: 'Dark and driving: a hero against the odds.' },
    { id: 'heroic', label: 'Heroic', blurb: 'Major and rising: the moment they win.' },
    { id: 'dread', label: 'Dread', blurb: 'Low and ominous: something is coming.' },
  ],
  arcs: { epic: ARC, heroic: ARC, dread: ARC },
  sceneLabel: { tension: 'Tension', build: 'Build', impact: 'Impact', quiet: 'Breath', finale: 'Finale' },
  scaleFor: { epic: all('aeolian'), heroic: all('major'), dread: all('phrygian') },
  hookRhythms: [
    [2, 2],
    [3, 1],
    [1, 1, 2],
    [2, 1, 1],
    [1.5, 0.5, 2],
  ],
  family: FAMILY,
  tempo: { epic: [88, 100], heroic: [96, 110], dread: [72, 84] },
  sceneTempo: { tension: -6, build: 0, impact: 4, quiet: -10, finale: 6 },
  progressions: {
    ...PROGRESSIONS,
    major: {
      statement: [
        ['I', 'V', 'vi', 'IV'],
        ['I', 'bVII', 'IV', 'I'],
        ['I', 'IV', 'vi', 'V'],
        ['I', 'V', 'IV', 'V'],
      ],
      contrast: [
        ['vi', 'IV', 'I', 'V'],
        ['IV', 'V', 'vi', 'vi'],
        ['IV', 'I', 'V', 'vi'],
      ],
    },
    minor: {
      statement: [
        ['i', 'bVI', 'bIII', 'bVII'],
        ['i', 'bVII', 'bVI', 'bVII'],
        ['i', 'bVI', 'iv', 'bVII'],
        ['i', 'bII', 'i', 'bVII'],
        ['i', 'bII', 'bIII', 'bII'],
      ],
      contrast: [
        ['bVI', 'bVII', 'i', 'i'],
        ['iv', 'bVI', 'bVII', 'i'],
        ['bVI', 'bII', 'i', 'bVII'],
      ],
    },
  },
  cadences: CADENCES,
  colour: {
    major: { V: [['V7', 0.2]] },
    lydian: {},
    minor: { i: [['i7', 0.2]], bVII: [['bVIIadd9', 0.2]] },
    dorian: {},
  },
  forms: {
    tension: form({ kind: 'statement', cadence: 'open', energy: 0.25 }),
    build: form(
      { kind: 'development', cadence: 'open', energy: 0.5 },
      { kind: 'development', cadence: 'open', energy: 0.75 },
    ),
    impact: form(
      { kind: 'statement', cadence: 'open', energy: 0.9 },
      { kind: 'return', cadence: 'close', energy: 1 },
    ),
    quiet: form({ kind: 'statement', cadence: 'close', energy: 0.2 }),
    finale: form({ kind: 'return', cadence: 'close', energy: 1 }),
  },
  parts: {
    tension: [
      theme('piano'),
      pad('strings-trem', 'Tremolo strings', [48, 68], 34),
      bass('basses', 'bass-pedal'),
      timpaniBeat,
      bells,
    ],
    build: [
      theme('cellos'),
      double('horn-vsco', 0.7),
      piece('strings-trem', 'riser', 'Rising strings', 'pad-riser', 'pad', { register: [50, 74] }),
      ostinato,
      bass('basses', 'bass-pulse'),
      timpaniBeat,
      { ...braam, minEnergy: 0.7 },
    ],
    impact: [
      theme('trumpet-vsco'),
      double('violins', 0, 12),
      choir,
      strings,
      ostinato,
      bass('tuba', 'bass-root'),
      braam,
      timpaniHits,
      bells,
      piece('horn-vsco', 'horns', 'Horns', 'fifths-held', 'pad', { level: 4 }),
    ],
    quiet: [
      theme('piano'),
      pad('string-orchestra', 'Strings', [52, 72], 36),
      piece('harp-vsco', 'harp', 'Harp', 'harp-slow', 'ostinato', { level: 3 }),
      bass('cellos', 'bass-root'),
    ],
    finale: [
      theme('trumpet-vsco'),
      double('violins', 0, 12),
      choir,
      strings,
      ostinato,
      bass('tuba', 'bass-root'),
      braam,
      timpaniHits,
      bells,
      piece('horn-vsco', 'horns', 'Horns', 'fifths-held', 'pad', { level: 4 }),
    ],
  } satisfies Record<Scene, PartTemplate[]>,
  melody: { range: [7, 12], stepShare: [0.55, 0.85] },
}
