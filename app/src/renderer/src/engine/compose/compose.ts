import type { FilmNote } from '@shared/progress'
import type { PlayRole } from '@/content/instruments/capabilities'
import { CINEMATIC } from '@/content/styles/cinematic'
import { issues } from '../music/critic'
import { composeChecked, composePiece } from '../music/generate'
import { makeMotif } from '../music/motif'
import type { Piece } from '../music/score'
import { chordName } from '../music/theory'
import { pick, rng } from '../random'
import { ARCS, type Mood, REEL_TITLES, type Role, SCENES, WORDS } from './fantasy'
import type { ModeName } from './harmony'

export interface FilmParams {
  genre: 'fantasy'
  mood: Mood
  /** The home key, 0 (C) to 11 (B). */
  tonic: number
  reels: 3 | 4 | 5
  seed: number
}

export interface ComposedLane {
  id: string
  label: string
  instrument: string
  notes: FilmNote[]
  /** The player can play this lane themselves. */
  playable?: boolean
  /** What the lane is for, and any extra loudness in dB, so the film can be mixed. */
  role?: PlayRole
  level?: number
}

export interface ComposedReel {
  /** `1`, `2`...: the reel's place in the film. */
  id: string
  role: Role
  title: string
  scene: string
  mode: ModeName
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

function toReel(piece: Piece, role: Role, index: number, params: FilmParams): ComposedReel {
  const rand = rng(params.seed * 31 + index * 977 + 4242)
  const lanes: ComposedLane[] = [...piece.parts]
    .sort((a, b) => LANE_ORDER.indexOf(a.id) - LANE_ORDER.indexOf(b.id))
    .map((p) => ({
      id: p.id,
      label: p.label,
      instrument: p.instrument,
      notes: p.notes,
      playable: p.playable,
      role: p.role,
      level: p.level,
    }))
  return {
    id: String(index + 1),
    role,
    title: pick(rand, REEL_TITLES[role]),
    scene: pick(rand, SCENES[role]),
    mode: piece.scale as ModeName,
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

const brief = (params: FilmParams, role: Role, index: number, attempt = 0) => ({
  pack: CINEMATIC,
  mood: params.mood,
  scene: role,
  tonic: params.tonic,
  seed: params.seed,
  index,
  attempt,
})

const motifFor = (params: FilmParams) => makeMotif(rng(params.seed ^ 0x9e3779b9))

/**
 * A whole film from a few choices and a seed. The same choices give the same film. Each reel is written, checked and, if
 * the critic finds anything, written again with the next seed, so what reaches the player has passed the rules.
 */
export function composeFilm(params: FilmParams, title = filmTitle(params.seed)): ComposedFilm {
  const motif = motifFor(params)
  const reels = ARCS[params.mood][params.reels].map((role, index) =>
    toReel(composeChecked(brief(params, role, index), motif).piece, role, index, params),
  )
  return { title, params, reels }
}

/** How many tries a reel needed before the critic was satisfied (24 means it never was). */
export function attemptsNeeded(params: FilmParams, role: Role, index: number): number {
  const motif = motifFor(params)
  for (let attempt = 0; attempt < 24; attempt++)
    if (!issues(composePiece(brief(params, role, index, attempt), motif).piece).length) return attempt + 1
  return 24
}

/** What the playability pass changed in each reel of a film, for finding writers that lean on it. */
export function repairsFor(params: FilmParams): string[] {
  const motif = motifFor(params)
  return ARCS[params.mood][params.reels].flatMap(
    (role, index) => composeChecked(brief(params, role, index), motif).repairs,
  )
}

/** For tuning the style: what the critic found in each attempt at one reel. */
export function diagnose(params: FilmParams, role: Role, index: number, attempts = 24): string[][] {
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
    q.genre === 'fantasy' &&
    typeof q.mood === 'string' &&
    q.mood in ARCS &&
    Number.isInteger(q.tonic) &&
    (q.tonic as number) >= 0 &&
    (q.tonic as number) < 12 &&
    (q.reels === 3 || q.reels === 4 || q.reels === 5) &&
    typeof q.seed === 'number' &&
    Number.isFinite(q.seed)
  )
}
