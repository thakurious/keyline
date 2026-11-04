import { RANGES } from '@/audio/ranges'

/** What a part is for, so the arranger can put the right instrument on it. */
export type PlayRole = 'melody' | 'counter' | 'pad' | 'bass' | 'ostinato' | 'colour' | 'hit'

/**
 * What an instrument, or the group of players one sound stands for, can actually play. The music engine checks every part
 * against this and never hands a player something they cannot play (docs/09 section 4.3).
 */
export interface Capability {
  /** Lowest and highest practical sounding notes (MIDI). */
  range: [number, number]
  /** Where it sounds best; the arranger prefers this. */
  comfortable?: [number, number]
  /**
   * How many players the sound stands for, which is the most notes at once. A sound of one player is one note at a time; a
   * section can play chords. Orchestra size is the default: four horns, two flutes, a string section of many.
   */
  voices: number
  /** The widest spread, in semitones, between the lowest and highest note sounding together. */
  span: number
  /** The most separate notes the instrument can play in one second and keep it up. */
  rate: number
  /**
   * For winds and brass: the longest a single player can go without a rest, in seconds, and how long the rest must be. Only
   * checked where one player carries a line, since a section breathes in turn.
   */
  breath?: { max: number; rest: number }
  roles: PlayRole[]
  /** `chapter`: the Instrument Ranges chapter. `reference`: standard figures, to be confirmed by a player of the instrument. */
  source: 'chapter' | 'reference'
}

type Spec = Omit<Capability, 'range' | 'comfortable' | 'source'> & { range?: [number, number] }

const WIND_BREATH = { max: 10, rest: 0.4 }
const BRASS_BREATH = { max: 8, rest: 0.5 }

const STRING_SECTION: Spec = {
  voices: 6,
  span: 48,
  rate: 9,
  roles: ['melody', 'counter', 'pad', 'ostinato', 'colour'],
}
const STRING_FEW: Spec = { voices: 4, span: 28, rate: 9, roles: ['melody', 'counter', 'pad', 'ostinato'] }
const STRING_SOLO: Spec = { voices: 2, span: 12, rate: 10, roles: ['melody', 'counter', 'colour'] }
const KEYS: Spec = {
  voices: 10,
  span: 60,
  rate: 14,
  roles: ['melody', 'counter', 'pad', 'bass', 'ostinato', 'colour'],
}
const MALLETS: Spec = { voices: 4, span: 24, rate: 10, roles: ['melody', 'colour', 'ostinato'] }

const SPECS: Record<string, Spec> = {
  // Strings
  'string-orchestra': STRING_SECTION,
  strings: STRING_SECTION,
  'strings-pizz': { ...STRING_SECTION, rate: 8, roles: ['bass', 'ostinato', 'colour', 'counter'] },
  'strings-trem': { ...STRING_SECTION, rate: 12, roles: ['pad', 'colour'] },
  'strings-spic': { ...STRING_SECTION, rate: 10, roles: ['ostinato', 'colour'] },
  violins: { ...STRING_FEW, roles: ['melody', 'counter', 'pad', 'ostinato'] },
  violas: { ...STRING_FEW, roles: ['counter', 'pad', 'ostinato'] },
  cellos: { ...STRING_FEW, rate: 8, roles: ['melody', 'counter', 'pad', 'bass', 'ostinato'] },
  basses: { ...STRING_FEW, voices: 2, span: 12, rate: 5, roles: ['bass', 'pad'] },
  'solo-violin': STRING_SOLO,
  violin: STRING_SOLO,
  cello: { ...STRING_SOLO, rate: 8, roles: ['melody', 'counter', 'bass', 'colour'] },
  contrabass: { ...STRING_SOLO, rate: 5, roles: ['bass', 'colour'] },
  // Woodwinds
  piccolo: { voices: 1, span: 0, rate: 10, breath: WIND_BREATH, roles: ['melody', 'colour'] },
  'flute-vsco': {
    voices: 2,
    span: 24,
    rate: 10,
    breath: WIND_BREATH,
    roles: ['melody', 'counter', 'colour'],
  },
  'flute-stac': { voices: 2, span: 24, rate: 10, breath: WIND_BREATH, roles: ['ostinato', 'colour'] },
  flute: { voices: 2, span: 24, rate: 10, breath: WIND_BREATH, roles: ['melody', 'counter', 'colour'] },
  oboe: { voices: 2, span: 24, rate: 8, breath: WIND_BREATH, roles: ['melody', 'counter'] },
  'oboe-stac': { voices: 2, span: 24, rate: 8, breath: WIND_BREATH, roles: ['ostinato', 'colour'] },
  'clarinet-vsco': {
    voices: 2,
    span: 24,
    rate: 10,
    breath: WIND_BREATH,
    roles: ['melody', 'counter', 'pad'],
  },
  'clarinet-stac': { voices: 2, span: 24, rate: 10, breath: WIND_BREATH, roles: ['ostinato', 'colour'] },
  clarinet: { voices: 2, span: 24, rate: 10, breath: WIND_BREATH, roles: ['melody', 'counter', 'pad'] },
  bassoon: { voices: 2, span: 24, rate: 6, breath: WIND_BREATH, roles: ['counter', 'bass', 'pad'] },
  'tenor-sax': { voices: 1, span: 0, rate: 8, breath: WIND_BREATH, roles: ['melody', 'counter'] },
  'tenor-sax-straight': { voices: 1, span: 0, rate: 8, breath: WIND_BREATH, roles: ['melody', 'pad'] },
  'tenor-sax-stac': { voices: 1, span: 0, rate: 8, breath: WIND_BREATH, roles: ['ostinato', 'colour'] },
  // Brass
  'horn-vsco': {
    voices: 4,
    span: 24,
    rate: 6,
    breath: BRASS_BREATH,
    roles: ['melody', 'counter', 'pad', 'hit'],
  },
  'horn-muted': { voices: 4, span: 24, rate: 6, breath: BRASS_BREATH, roles: ['colour', 'pad'] },
  'french-horn': {
    voices: 4,
    span: 24,
    rate: 6,
    breath: BRASS_BREATH,
    roles: ['melody', 'counter', 'pad', 'hit'],
  },
  'trumpet-vsco': { voices: 3, span: 19, rate: 7, breath: BRASS_BREATH, roles: ['melody', 'counter', 'hit'] },
  'trumpet-muted': { voices: 3, span: 19, rate: 7, breath: BRASS_BREATH, roles: ['colour', 'counter'] },
  'trumpet-harmon': { voices: 3, span: 19, rate: 7, breath: BRASS_BREATH, roles: ['colour', 'melody'] },
  trumpet: { voices: 3, span: 19, rate: 7, breath: BRASS_BREATH, roles: ['melody', 'counter', 'hit'] },
  trombone: { voices: 3, span: 24, rate: 5, breath: BRASS_BREATH, roles: ['pad', 'bass', 'hit', 'counter'] },
  tuba: { voices: 1, span: 0, rate: 4, breath: BRASS_BREATH, roles: ['bass', 'hit'] },
  // Plucked and keys
  'harp-vsco': { voices: 8, span: 48, rate: 12, roles: ['ostinato', 'colour', 'pad', 'counter'] },
  'concert-harp': { voices: 8, span: 48, rate: 12, roles: ['ostinato', 'colour', 'pad', 'counter'] },
  harp: { voices: 8, span: 48, rate: 12, roles: ['ostinato', 'colour', 'pad', 'counter'] },
  piano: KEYS,
  steinway: KEYS,
  kawai: KEYS,
  'upright-piano': KEYS,
  'upright-piano-2': KEYS,
  'upright-yamaha': KEYS,
  'upright-knight': KEYS,
  organ: { ...KEYS, rate: 10, roles: ['pad', 'bass', 'melody', 'counter'] },
  'organ-soft': { ...KEYS, rate: 10, roles: ['pad', 'bass', 'counter'] },
  'pipe-organ': { ...KEYS, rate: 10, roles: ['pad', 'bass', 'melody', 'counter'] },
  'renaissance-organ': { ...KEYS, rate: 10, roles: ['pad', 'counter'] },
  'harpsichord-italian': { ...KEYS, rate: 12, roles: ['ostinato', 'counter', 'melody'] },
  'harpsichord-flemish': { ...KEYS, rate: 12, roles: ['ostinato', 'counter', 'melody'] },
  'harpsichord-french': { ...KEYS, rate: 12, roles: ['ostinato', 'counter', 'melody'] },
  celesta: { voices: 10, span: 36, rate: 10, roles: ['melody', 'colour', 'ostinato'] },
  // Percussion that plays pitches
  timpani: { voices: 2, span: 9, rate: 8, roles: ['hit', 'bass', 'ostinato'] },
  glockenspiel: MALLETS,
  xylophone: MALLETS,
  marimba: { ...MALLETS, roles: ['melody', 'ostinato', 'colour', 'bass'] },
  vibraphone: { ...MALLETS, rate: 8, roles: ['melody', 'pad', 'colour'] },
  'tubular-bells': { voices: 2, span: 12, rate: 3, roles: ['hit', 'colour'] },
  choir: {
    voices: 4,
    span: 48,
    rate: 4,
    breath: { max: 12, rest: 0.4 },
    roles: ['pad', 'melody', 'counter'],
  },
}

/** Ranges that the Instrument Ranges chapter does not give: standard figures for the instrument, to be confirmed. */
const REFERENCE_RANGES: Record<string, [number, number]> = {
  piano: [21, 108],
  steinway: [21, 108],
  kawai: [21, 108],
  'upright-piano': [21, 108],
  'upright-piano-2': [21, 108],
  'upright-yamaha': [21, 108],
  'upright-knight': [21, 108],
  organ: [36, 96],
  'organ-soft': [36, 96],
  'pipe-organ': [24, 96],
  'renaissance-organ': [36, 84],
  'harpsichord-italian': [29, 89],
  'harpsichord-flemish': [29, 89],
  'harpsichord-french': [29, 89],
  // Timpani: the four drums of an orchestral set cover D2 to A3.
  timpani: [38, 57],
  xylophone: [65, 108],
  marimba: [45, 96],
  vibraphone: [53, 89],
  'tubular-bells': [60, 77],
  'tenor-sax': [44, 75],
  'tenor-sax-straight': [44, 75],
  'tenor-sax-stac': [44, 75],
}

function build(): Record<string, Capability> {
  const out: Record<string, Capability> = {}
  for (const [id, spec] of Object.entries(SPECS)) {
    const card = RANGES[id]
    const reference = REFERENCE_RANGES[id]
    const range = card?.full ?? reference ?? spec.range
    if (!range) throw new Error(`No range for ${id}`)
    const { range: _unused, ...rest } = spec
    out[id] = { ...rest, range, comfortable: card?.comfortable, source: card ? 'chapter' : 'reference' }
  }
  return out
}

export const CAPABILITIES: Record<string, Capability> = build()

export function capabilityOf(instrument: string): Capability | undefined {
  return CAPABILITIES[instrument]
}
