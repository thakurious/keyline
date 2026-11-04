import type { PlayRole } from './capabilities'

/**
 * How the instruments are balanced against each other in a film. Left alone, the sounds differ by 20 dB at the same
 * velocity (a flute or a celesta is far louder than a timpani or a bass), so a tune on a celesta drowns a whole orchestra.
 * Each instrument's loudness is measured by playing it a standard phrase at velocity 80 and weighing the result as the ear
 * does (A-weighting); a part is then turned up or down to the level its job in the mix calls for.
 *
 * Re-measure after changing any instrument's gain or samples: `node e2e/loudness.mjs` prints this table.
 */

/** Loudness of each instrument playing the same phrase at velocity 80, in dB (A-weighted): higher is louder. */
export const LOUDNESS: Record<string, number> = {
  basses: -47.5,
  bassoon: -42.1,
  celesta: -30.5,
  cello: -34.7,
  cellos: -44.5,
  choir: -43.7,
  clarinet: -29.7,
  'clarinet-stac': -38.1,
  'clarinet-vsco': -40.8,
  'concert-harp': -31.9,
  contrabass: -41.3,
  flute: -29.0,
  'flute-stac': -43.7,
  'flute-vsco': -40.3,
  'french-horn': -33.3,
  glockenspiel: -42.8,
  harp: -36.5,
  'harp-vsco': -33.4,
  'harpsichord-flemish': -37.5,
  'harpsichord-french': -41.3,
  'harpsichord-italian': -36.6,
  'horn-muted': -39.1,
  'horn-vsco': -39.7,
  kawai: -38.9,
  marimba: -37.7,
  oboe: -31.8,
  'oboe-stac': -29.4,
  organ: -42.4,
  'organ-soft': -41.9,
  piano: -46.6,
  piccolo: -33.7,
  'pipe-organ': -42.0,
  'renaissance-organ': -39.9,
  'solo-violin': -36.7,
  steinway: -36.0,
  'string-orchestra': -40.2,
  strings: -35.6,
  'strings-pizz': -38.6,
  'strings-spic': -39.8,
  'strings-trem': -41.3,
  'tenor-sax': -37.3,
  'tenor-sax-stac': -40.0,
  'tenor-sax-straight': -42.3,
  timpani: -48.6,
  trombone: -36.9,
  trumpet: -34.0,
  'trumpet-harmon': -40.5,
  'trumpet-muted': -37.6,
  'trumpet-vsco': -34.1,
  tuba: -43.1,
  'tubular-bells': -34.3,
  'upright-knight': -41.2,
  'upright-piano': -37.8,
  'upright-piano-2': -40.5,
  'upright-yamaha': -43.3,
  vibraphone: -31.6,
  violas: -39.2,
  violin: -35.7,
  violins: -37.3,
  xylophone: -38.6,
}

/** The loudness a part should have in the mix, by what it is for. The tune leads; the rest sit behind it. */
export const ROLE_TARGET: Record<PlayRole, number> = {
  melody: -33,
  counter: -37,
  pad: -39,
  bass: -38,
  ostinato: -40,
  colour: -42,
  hit: -37,
}

/** Where each instrument sits on the stage, from -1 (far left) to 1 (far right), as an orchestra is seated. */
export const PAN: Record<string, number> = {
  violins: -0.45,
  'solo-violin': -0.3,
  violin: -0.3,
  violas: 0.15,
  cellos: 0.3,
  cello: 0.3,
  basses: 0.55,
  contrabass: 0.55,
  'strings-pizz': 0.2,
  'strings-spic': -0.2,
  'harp-vsco': -0.6,
  'concert-harp': -0.6,
  harp: -0.6,
  piccolo: -0.1,
  'flute-vsco': -0.2,
  flute: -0.2,
  oboe: -0.05,
  'clarinet-vsco': 0.1,
  clarinet: 0.1,
  bassoon: 0.25,
  'horn-vsco': 0.4,
  'french-horn': 0.4,
  'trumpet-vsco': 0.3,
  trumpet: 0.3,
  trombone: 0.4,
  tuba: 0.5,
  timpani: 0.2,
  celesta: 0.35,
  glockenspiel: 0.4,
  vibraphone: 0.35,
  marimba: 0.3,
  xylophone: 0.35,
  'tubular-bells': 0.45,
}

/**
 * How bright an instrument may be in a mix: the top of its sound, in Hz, above which it is rolled off. Struck bells and bars
 * have a very sharp, high start that reads as a click or a chime that will not blend; real halls soften it and so does this.
 */
export const BRIGHTNESS: Record<string, number> = {
  glockenspiel: 5000,
  celesta: 6500,
  vibraphone: 6500,
  xylophone: 6000,
  'tubular-bells': 6000,
  marimba: 7000,
  piccolo: 8000,
  'trumpet-harmon': 6000,
  'harpsichord-italian': 7000,
  'harpsichord-flemish': 7000,
  'harpsichord-french': 7000,
}

const MIN_DB = -15
const MAX_DB = 12

/** The gain in dB to give an instrument playing a part of this kind, plus any extra the style asks for. */
export function mixDb(instrument: string, role: PlayRole, offset = 0): number {
  const heard = LOUDNESS[instrument]
  if (heard === undefined) return offset
  return Math.max(MIN_DB, Math.min(MAX_DB, ROLE_TARGET[role] - heard)) + offset
}

export const dbToGain = (db: number): number => 10 ** (db / 20)
