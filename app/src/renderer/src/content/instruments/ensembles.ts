import { INSTRUMENTS } from '@/audio/instruments'
import { CAPABILITIES } from './capabilities'

/** The instruments a player can choose to have a film written for, grouped as an orchestra is. */
export interface EnsembleChoice {
  id: string
  label: string
  group: 'Strings' | 'Woodwinds' | 'Brass' | 'Keys and plucked' | 'Percussion' | 'Voices'
}

const CHOSEN: [string, EnsembleChoice['group']][] = [
  ['violins', 'Strings'],
  ['violas', 'Strings'],
  ['cellos', 'Strings'],
  ['basses', 'Strings'],
  ['string-orchestra', 'Strings'],
  ['strings-pizz', 'Strings'],
  ['solo-violin', 'Strings'],
  ['flute-vsco', 'Woodwinds'],
  ['oboe', 'Woodwinds'],
  ['clarinet-vsco', 'Woodwinds'],
  ['bassoon', 'Woodwinds'],
  ['piccolo', 'Woodwinds'],
  ['tenor-sax', 'Woodwinds'],
  ['horn-vsco', 'Brass'],
  ['trumpet-vsco', 'Brass'],
  ['trombone', 'Brass'],
  ['tuba', 'Brass'],
  ['piano', 'Keys and plucked'],
  ['harp-vsco', 'Keys and plucked'],
  ['organ-soft', 'Keys and plucked'],
  ['celesta', 'Keys and plucked'],
  ['timpani', 'Percussion'],
  ['vibraphone', 'Percussion'],
  ['glockenspiel', 'Percussion'],
  ['marimba', 'Percussion'],
  ['tubular-bells', 'Percussion'],
  ['choir', 'Voices'],
]

export const ENSEMBLE_CHOICES: EnsembleChoice[] = CHOSEN.map(([id, group]) => ({
  id,
  label: INSTRUMENTS.find((i) => i.id === id)?.label ?? id,
  group,
}))

export interface Preset {
  id: string
  label: string
  blurb: string
  /** Empty means "the style's own band". */
  instruments: string[]
}

export const PRESETS: Preset[] = [
  { id: 'own', label: 'The style’s own band', blurb: 'Whatever the style normally uses.', instruments: [] },
  {
    id: 'orchestra',
    label: 'Full orchestra',
    blurb: 'Strings, winds, brass, harp, timpani and choir.',
    instruments: [
      'string-orchestra',
      'violins',
      'cellos',
      'basses',
      'flute-vsco',
      'oboe',
      'clarinet-vsco',
      'horn-vsco',
      'trumpet-vsco',
      'trombone',
      'tuba',
      'harp-vsco',
      'timpani',
      'choir',
      'tubular-bells',
    ],
  },
  {
    id: 'quartet',
    label: 'String quartet',
    blurb: 'Violins, violas, cellos and basses.',
    instruments: ['violins', 'violas', 'cellos', 'basses'],
  },
  {
    id: 'piano-strings',
    label: 'Piano and strings',
    blurb: 'A piano with a string section under it.',
    instruments: ['piano', 'string-orchestra', 'cellos', 'basses'],
  },
  {
    id: 'winds-harp',
    label: 'Winds and harp',
    blurb: 'Flute, oboe, clarinet, horn and harp.',
    instruments: ['flute-vsco', 'oboe', 'clarinet-vsco', 'bassoon', 'horn-vsco', 'harp-vsco'],
  },
  {
    id: 'brass',
    label: 'Brass and drums',
    blurb: 'Horn, trumpet, trombone, tuba and timpani.',
    instruments: ['horn-vsco', 'trumpet-vsco', 'trombone', 'tuba', 'timpani'],
  },
  {
    id: 'quartet-jazz',
    label: 'Jazz quartet',
    blurb: 'Piano, pizzicato bass, vibraphone and saxophone.',
    instruments: ['piano', 'strings-pizz', 'vibraphone', 'tenor-sax'],
  },
  { id: 'custom', label: 'Choose individually', blurb: 'Pick every instrument yourself.', instruments: [] },
]

/** Whether the instruments chosen include one that can carry a tune: without it nothing could be written. */
export function canCarryTune(ids: string[]): boolean {
  return ids.some((id) => CAPABILITIES[id]?.roles.includes('melody'))
}
