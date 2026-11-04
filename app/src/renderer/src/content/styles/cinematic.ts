import {
  ARCS,
  CADENCES,
  FAMILY,
  MODE_FOR,
  MOODS,
  PROGRESSIONS,
  ROLE_TEMPO,
  TEMPO,
} from '@/engine/compose/fantasy'
import type { PartTemplate, Scene, SectionPlan, StylePack } from './types'

const STRINGS_PAD: PartTemplate = {
  id: 'pad',
  label: 'Strings',
  instrument: 'string-orchestra',
  role: 'pad',
  figure: 'pad',
  register: [52, 72],
  velocity: 44,
}
const CHOIR_PAD: PartTemplate = {
  id: 'pad',
  label: 'Choir',
  instrument: 'choir',
  role: 'pad',
  figure: 'pad',
  register: [57, 76],
  velocity: 44,
}
const STRINGS_UNDER_CHOIR: PartTemplate = {
  id: 'strings',
  label: 'Strings',
  instrument: 'string-orchestra',
  role: 'pad',
  figure: 'pad',
  register: [55, 74],
  velocity: 40,
}
const HARP: PartTemplate = {
  id: 'harp',
  label: 'Harp',
  instrument: 'harp-vsco',
  role: 'ostinato',
  figure: 'harp-arpeggio',
  level: 3,
}
const TIMPANI: PartTemplate = {
  id: 'timpani',
  label: 'Timpani',
  instrument: 'timpani',
  role: 'hit',
  figure: 'timpani',
}
const HORNS: PartTemplate = {
  id: 'horns',
  label: 'Horns',
  instrument: 'horn-vsco',
  role: 'pad',
  figure: 'fifths-held',
  level: 4,
}

const theme = (instrument: string): PartTemplate => ({
  id: 'theme',
  label: 'Theme',
  instrument,
  role: 'melody',
  figure: 'melody',
})
const double = (instrument: string, minEnergy: number, transpose = 0): PartTemplate => ({
  id: 'double',
  label: 'Theme doubled',
  instrument,
  role: 'melody',
  figure: 'melody-double',
  minEnergy,
  transpose,
  level: -4,
})
const bass = (instrument: string, figure: string, fromBar = 0): PartTemplate => ({
  id: 'bass',
  label: 'Bass',
  instrument,
  role: 'bass',
  figure,
  fromBar,
})

const form = (...sections: Omit<SectionPlan, 'bars'>[]): SectionPlan[] =>
  sections.map((s) => ({ ...s, bars: 8 }))

/** The fantasy and cinematic film style: strings, winds, harp, horns and choir, in modal colours. */
export const CINEMATIC: StylePack = {
  id: 'fantasy',
  label: 'Cinematic fantasy',
  blurb: 'Strings, winds, harp, horns and choir in modal colours: a score for a journey.',
  moods: MOODS,
  arcs: ARCS,
  sceneLabel: { intro: 'Intro', journey: 'Journey', wonder: 'Wonder', peril: 'Peril', triumph: 'Triumph' },
  scaleFor: { wonder: MODE_FOR.bright, adventure: MODE_FOR.bright, dark: MODE_FOR.dark },
  family: FAMILY,
  tempo: TEMPO,
  sceneTempo: ROLE_TEMPO,
  progressions: PROGRESSIONS,
  cadences: CADENCES,
  colour: {
    major: {
      V: [['V7', 0.45]],
      IV: [
        ['IVmaj7', 0.25],
        ['IVadd9', 0.2],
      ],
      vi: [['vi7', 0.3]],
      I: [['Iadd9', 0.15]],
      iii: [['iii7', 0.3]],
    },
    lydian: {
      I: [['Imaj7', 0.4]],
      II: [['II7', 0.3]],
      V: [['V7', 0.3]],
      vi: [['vi7', 0.3]],
      IV: [['IVmaj7', 0.25]],
    },
    minor: {
      i: [['i7', 0.3]],
      iv: [['iv7', 0.4]],
      bVI: [['bVImaj7', 0.3]],
      bVII: [
        ['bVII7', 0.2],
        ['bVIIadd9', 0.2],
      ],
      bIII: [['bIIImaj7', 0.25]],
    },
    dorian: {
      i: [['i7', 0.4]],
      IV: [['IV7', 0.3]],
      bVII: [['bVIImaj7', 0.2]],
      bIII: [['bIIImaj7', 0.2]],
    },
  },
  forms: {
    intro: form({ kind: 'statement', cadence: 'close', energy: 0.35 }),
    journey: form(
      { kind: 'statement', cadence: 'open', energy: 0.5 },
      { kind: 'return', cadence: 'close', energy: 0.75 },
    ),
    wonder: form({ kind: 'statement', cadence: 'close', energy: 0.55 }),
    peril: form(
      { kind: 'development', cadence: 'open', energy: 0.7 },
      { kind: 'return', cadence: 'close', energy: 0.9 },
    ),
    triumph: form(
      { kind: 'statement', cadence: 'open', energy: 0.75 },
      { kind: 'return', cadence: 'close', lift: 2, energy: 1 },
    ),
  } satisfies Record<Scene, SectionPlan[]>,
  parts: {
    intro: [
      theme('flute-vsco'),
      STRINGS_PAD,
      bass('cellos', 'bass-pedal', 4),
      HARP,
      {
        id: 'sparkle',
        label: 'Sparkle',
        instrument: 'celesta',
        role: 'colour',
        figure: 'sparkle',
        level: 8,
      },
    ],
    journey: [
      theme('violins'),
      double('oboe', 0.7),
      STRINGS_PAD,
      bass('cellos', 'bass-root-fifth'),
      HARP,
      { ...HORNS, minEnergy: 0.7 },
      { ...TIMPANI, minEnergy: 0.7 },
    ],
    wonder: [
      theme('celesta'),
      { ...double('glockenspiel', 0, 12), level: -9 },
      CHOIR_PAD,
      STRINGS_UNDER_CHOIR,
      bass('cellos', 'bass-root'),
      HARP,
    ],
    peril: [
      theme('cellos'),
      double('horn-vsco', 0.8),
      STRINGS_PAD,
      bass('basses', 'bass-pulse'),
      {
        id: 'ostinato',
        label: 'Strings, driving',
        instrument: 'strings-spic',
        role: 'ostinato',
        figure: 'ostinato-eighths',
      },
      {
        id: 'brass',
        label: 'Brass',
        instrument: 'trombone',
        role: 'hit',
        figure: 'brass-stabs',
      },
      TIMPANI,
    ],
    triumph: [
      theme('violins'),
      double('trumpet-vsco', 0.9),
      CHOIR_PAD,
      STRINGS_UNDER_CHOIR,
      bass('basses', 'bass-root-fifth'),
      HARP,
      HORNS,
      TIMPANI,
    ],
  },
  melody: { range: [9, 15], stepShare: [0.5, 0.8] },
}
