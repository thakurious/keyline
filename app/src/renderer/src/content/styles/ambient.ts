import { CADENCES, FAMILY, PROGRESSIONS } from '@/engine/compose/fantasy'
import type { ScaleName } from '@/engine/music/theory'
import { bass, double, form, pad, theme } from './helpers'
import type { PartTemplate, StylePack } from './types'

const harp: PartTemplate = {
  id: 'harp',
  label: 'Harp',
  instrument: 'harp-vsco',
  role: 'ostinato',
  figure: 'harp-slow',
  level: 3,
}
const drone: PartTemplate = {
  id: 'drone',
  label: 'Organ drone',
  instrument: 'organ-soft',
  role: 'pad',
  figure: 'fifths-held',
  level: 2,
}
const choir = pad('choir', 'Choir', [57, 76], 38)
const strings = pad('string-orchestra', 'Strings', [48, 70], 36, 'strings')

const arc = {
  3: ['drift', 'swell', 'fade'],
  4: ['drift', 'swell', 'drift', 'fade'],
  5: ['drift', 'swell', 'drift', 'swell', 'fade'],
}
const same = (value: ScaleName) => ({ drift: value, swell: value, fade: value })

/** Slow, wide music: long chords, a harp turning over, and a sparse tune with room around it. */
export const AMBIENT: StylePack = {
  id: 'ambient',
  label: 'Ambient',
  blurb: 'Long chords and room to breathe: a pad, a slow harp and a few notes.',
  moods: [
    { id: 'calm', label: 'Calm', blurb: 'Lydian light: still water.' },
    { id: 'dreamy', label: 'Dreamy', blurb: 'Dorian haze: half asleep.' },
    { id: 'deep', label: 'Deep', blurb: 'Minor and low: a long way down.' },
  ],
  arcs: { calm: arc, dreamy: arc, deep: arc },
  sceneLabel: { drift: 'Drift', swell: 'Swell', fade: 'Fade' },
  scaleFor: { calm: same('lydian'), dreamy: same('dorian'), deep: same('aeolian') },
  hookRhythms: [
    [2, 2],
    [3, 1],
    [2, 1, 1],
    [1, 1, 2],
  ],
  family: FAMILY,
  tempo: { calm: [52, 62], dreamy: [54, 64], deep: [50, 58] },
  sceneTempo: { drift: 0, swell: 2, fade: -2 },
  progressions: PROGRESSIONS,
  cadences: CADENCES,
  colour: {
    major: {
      I: [
        ['Imaj7', 0.5],
        ['Iadd9', 0.3],
      ],
      IV: [['IVmaj7', 0.5]],
      V: [['Vsus4', 0.3]],
      vi: [['vi7', 0.4]],
    },
    lydian: {
      I: [['Imaj7', 0.5]],
      II: [['II7', 0.3]],
      V: [['Vsus4', 0.2]],
      vi: [['vi7', 0.4]],
      IV: [['IVmaj7', 0.4]],
    },
    minor: {
      i: [['i7', 0.4]],
      bVI: [['bVImaj7', 0.5]],
      bVII: [['bVIIadd9', 0.4]],
      bIII: [['bIIImaj7', 0.4]],
    },
    dorian: {
      i: [['i7', 0.5]],
      IV: [
        ['IV7', 0.2],
        ['IVadd9', 0.2],
      ],
      bVII: [['bVIImaj7', 0.3]],
    },
  },
  forms: {
    drift: form({ kind: 'statement', cadence: 'open', energy: 0.25 }),
    swell: form({ kind: 'statement', cadence: 'open', energy: 0.55 }),
    fade: form({ kind: 'statement', cadence: 'close', energy: 0.2 }),
  },
  parts: {
    drift: [theme('flute-vsco'), choir, strings, harp, bass('basses', 'bass-pedal')],
    swell: [
      theme('vibraphone'),
      double('flute-vsco', 0.5),
      choir,
      strings,
      harp,
      drone,
      bass('basses', 'bass-pedal'),
    ],
    fade: [theme('flute-vsco'), choir, strings, harp],
  },
  melody: { range: [6, 10], stepShare: [0.6, 0.9] },
}
