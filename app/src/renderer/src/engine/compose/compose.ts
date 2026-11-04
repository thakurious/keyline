import type { FilmNote } from '@shared/progress'
import type { PlayRole } from '@/content/instruments/capabilities'
import { PACKS, packFor } from '@/content/styles'
import type { StylePack } from '@/content/styles/types'
import { issues } from '../music/critic'
import { composeChecked, composePiece } from '../music/generate'
import { makeMotif } from '../music/motif'
import type { Piece } from '../music/score'
import { chordName, type ScaleName } from '../music/theory'
import { pick, rng } from '../random'
import { REEL_TITLES, type Role, SCENES, WORDS } from './fantasy'

export interface FilmParams {
  /** The style: a key of `PACKS`. */
  genre: string
  mood: string
  /** The home key, 0 (C) to 11 (B). */
  tonic: number
  reels: 3 | 4 | 5
  seed: number
  /** The instruments to write for, if the player chose; otherwise the style's own band. */
  ensemble?: string[]
}

export interface ComposedLane {
  id: string
  label: string
  instrument: string
  notes: FilmNote[]
  /** The player can play this lane themselves. */
  playable?: boolean
  /** How much it asks of a player at a keyboard. */
  effort?: 'easy' | 'medium' | 'hard'
  /** What the lane is for, and any extra loudness in dB, so the film can be mixed. */
  role?: PlayRole
  level?: number
}

export interface ComposedReel {
  /** `1`, `2`...: the reel's place in the film. */
  id: string
  role: string
  title: string
  scene: string
  mode: ScaleName
  tonic: number
  tempo: number
  bars: number
  /** The chord of each bar, by name. */
  chords: string[]
  lanes: ComposedLane[]
}

export interface ComposedFilm {
  title: string
  params: FilmParams
  reels: ComposedReel[]
}

const TITLE_PATTERNS = [
  (a: string, n: string) => `The ${a} ${n}`,
  (a: string, _n: string, p: string) => `Beyond the ${a} ${p}`,
  (a: string, n: string, p: string) => `${n} of the ${a} ${p}`,
]

export function filmTitle(seed: number): string {
  const rand = rng(seed ^ 0x51ed270b)
  return pick(rand, TITLE_PATTERNS)(
    pick(rand, WORDS.adjectives),
    pick(rand, WORDS.nouns),
    pick(rand, WORDS.places),
  )
}

/** Lanes not named here come after those that are. */
const order = (id: string) => (LANE_ORDER.includes(id) ? LANE_ORDER.indexOf(id) : 99)

/** The order lanes are shown in. */
const LANE_ORDER = [
  'theme',
  'double',
  'pad',
  'strings',
  'bass',
  'harp',
  'sparkle',
  'horns',
  'ostinato',
  'brass',
  'timpani',
]

function toReel(piece: Piece, role: string, index: number, params: FilmParams): ComposedReel {
  const pack = packOf(params)
  const rand = rng(params.seed * 31 + index * 977 + 4242)
  const lanes: ComposedLane[] = [...piece.parts]
    .sort((a, b) => order(a.id) - order(b.id))
    .map((p) => ({
      id: p.id,
      label: p.label,
      instrument: p.instrument,
      notes: p.notes,
      playable: p.playable,
      effort: p.effort,
      role: p.role,
      level: p.level,
    }))
  return {
    id: String(index + 1),
    role,
    // The fantasy film has its own titles and scene cards; other styles name each part for what it is.
    title:
      params.genre === 'fantasy' ? pick(rand, REEL_TITLES[role as Role]) : (pack.sceneLabel[role] ?? role),
    scene: params.genre === 'fantasy' ? pick(rand, SCENES[role as Role]) : pack.blurb,
    mode: piece.scale,
    tonic: params.tonic,
    tempo: piece.tempo,
    bars: piece.bars,
    // One name for each bar; a bar that changes chord shows both, as "Dsus4→D".
    chords: Array.from({ length: piece.bars }, (_, bar) =>
      piece.chords
        .filter(
          (e) => e.start >= bar * piece.beatsPerBar - 1e-9 && e.start < (bar + 1) * piece.beatsPerBar - 1e-9,
        )
        .map((e) => chordName(e.chord, e.tonic, piece.scale))
        .join('→'),
    ),
    lanes,
  }
}

const packOf = (params: FilmParams): StylePack => PACKS[params.genre] ?? (PACKS.fantasy as StylePack)

const brief = (params: FilmParams, role: string, index: number, attempt = 0) => ({
  pack: packOf(params),
  mood: params.mood,
  scene: role,
  tonic: params.tonic,
  seed: params.seed,
  index,
  attempt,
  ensemble: params.ensemble,
})

const motifFor = (params: FilmParams) => makeMotif(rng(params.seed ^ 0x9e3779b9), packOf(params).hookRhythms)

const arcOf = (params: FilmParams): string[] => packOf(params).arcs[params.mood]?.[params.reels] ?? []

/**
 * A whole film from a few choices and a seed. The same choices give the same film. Each reel is written, checked and, if
 * the critic finds anything, written again with the next seed, so what reaches the player has passed the rules.
 */
export function composeFilm(params: FilmParams, title = filmTitle(params.seed)): ComposedFilm {
  const motif = motifFor(params)
  const reels = arcOf(params).map((role, index) =>
    toReel(composeChecked(brief(params, role, index), motif).piece, role, index, params),
  )
  return { title, params, reels }
}

/** How many tries a reel needed before the critic was satisfied (24 means it never was). */
export function attemptsNeeded(params: FilmParams, role: string, index: number): number {
  const motif = motifFor(params)
  for (let attempt = 0; attempt < 24; attempt++)
    if (!issues(composePiece(brief(params, role, index, attempt), motif).piece).length) return attempt + 1
  return 24
}

/** What the playability pass changed in each reel of a film, for finding writers that lean on it. */
export function repairsFor(params: FilmParams): string[] {
  const motif = motifFor(params)
  return arcOf(params).flatMap((role, index) => composeChecked(brief(params, role, index), motif).repairs)
}

/** For tuning the style: what the critic found in each attempt at one reel. */
export function diagnose(params: FilmParams, role: string, index: number, attempts = 24): string[][] {
  const motif = motifFor(params)
  return Array.from({ length: attempts }, (_, a) =>
    issues(composePiece(brief(params, role, index, a), motif).piece),
  )
}

/** Whether stored choices can make a film: a damaged or hand-edited film must not take the page down. */
export function isFilmParams(p: unknown): p is FilmParams {
  const q = p as Partial<FilmParams> | null
  return (
    !!q &&
    typeof q.genre === 'string' &&
    !!packFor(q.genre) &&
    typeof q.mood === 'string' &&
    q.mood in (packFor(q.genre)?.arcs ?? {}) &&
    Number.isInteger(q.tonic) &&
    (q.tonic as number) >= 0 &&
    (q.tonic as number) < 12 &&
    (q.reels === 3 || q.reels === 4 || q.reels === 5) &&
    typeof q.seed === 'number' &&
    Number.isFinite(q.seed) &&
    (q.ensemble === undefined ||
      (Array.isArray(q.ensemble) && q.ensemble.every((i) => typeof i === 'string')))
  )
}
