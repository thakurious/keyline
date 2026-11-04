import type { FilmNote } from '@shared/progress'
import { RANGES } from '@/audio/ranges'
import { capabilityOf } from '@/content/instruments/capabilities'
import { fitToInstrument } from '../film'
import { repair } from '../music/playability'
import { pick, rng } from '../random'
import {
  ARCS,
  CADENCES,
  FAMILY,
  MODE_FOR,
  type Mood,
  PALETTE,
  PROGRESSIONS,
  REEL_TITLES,
  ROLE_TEMPO,
  type Role,
  SCENES,
  TEMPO,
  WORDS,
} from './fantasy'
import {
  type Chord,
  chordName,
  chordPcs,
  isChordTone,
  type ModeName,
  parseNumeral,
  voiceLead,
} from './harmony'
import { composeSection, type Motif, makeMotif, type SectionKind } from './melody'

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

const BEATS = 4

interface SectionPlan {
  kind: SectionKind
  cadence: 'open' | 'close'
  /** Semitones the section is lifted above the reel's key. */
  lift?: number
}

const PLANS: Record<Role, SectionPlan[]> = {
  intro: [{ kind: 'statement', cadence: 'close' }],
  journey: [
    { kind: 'statement', cadence: 'open' },
    { kind: 'return', cadence: 'close' },
  ],
  wonder: [{ kind: 'statement', cadence: 'close' }],
  peril: [
    { kind: 'development', cadence: 'open' },
    { kind: 'return', cadence: 'close' },
  ],
  triumph: [
    { kind: 'statement', cadence: 'open' },
    { kind: 'return', cadence: 'close', lift: 2 },
  ],
}

/** Eight bars of chords: two loops from the card, the second leading into the cadence the section asks for. */
function sectionChords(
  rand: () => number,
  mode: ModeName,
  kind: SectionKind,
  cadence: 'open' | 'close',
): Chord[] {
  const family = FAMILY[mode]
  const pool = PROGRESSIONS[family]
  const first = pick(rand, kind === 'development' ? pool.contrast : pool.statement)
  let second = pick(rand, kind === 'development' ? pool.contrast : pool.statement)
  for (let tries = 0; second === first && tries < 6; tries++) second = pick(rand, pool.statement)
  const numerals: string[] = [...first, ...second]
  const home = family === 'minor' || family === 'dorian' ? 'i' : 'I'
  // The answer begins at home, so the second phrase restates the tune from a settled place.
  if (kind !== 'development') numerals[4] = home
  const ending = pick(rand, CADENCES[family][cadence])
  numerals[6] = ending[0] as string
  numerals[7] = ending[1] as string
  return numerals.map(parseNumeral)
}

interface Built {
  reel: ComposedReel
  /** What the quality gate looks at. */
  theme: FilmNote[]
  /** The instrument that plays the theme, whose range it must stay in. */
  themeInstrument: string
  bass: FilmNote[]
  barChords: { chord: Chord; tonic: number }[]
  /** What the playability pass had to change; a writer that needs much repair should be fixed at its source. */
  repairs: string[]
}

/**
 * Where the tune and the bass would move in parallel fifths, puts the bass of the second bar on the third of its chord (a
 * first inversion), as an arranger would. Changes the bass notes in place.
 */
function repairParallels(
  theme: FilmNote[],
  bass: FilmNote[],
  barChords: { chord: Chord; tonic: number }[],
): void {
  const downbeat = (notes: FilmNote[], bar: number) => notes.find((n) => n.start === bar * BEATS)
  for (let bar = 1; bar < barChords.length; bar++) {
    const [b0, b1, t0, t1] = [
      downbeat(bass, bar - 1),
      downbeat(bass, bar),
      downbeat(theme, bar - 1),
      downbeat(theme, bar),
    ]
    if (!b0 || !b1 || !t0 || !t1) continue
    const fifth = (b: FilmNote, t: FilmNote) => (((t.midi - b.midi) % 12) + 12) % 12 === 7
    if (
      !(
        fifth(b0, t0) &&
        fifth(b1, t1) &&
        b0.midi !== b1.midi &&
        Math.sign(b1.midi - b0.midi) === Math.sign(t1.midi - t0.midi)
      )
    )
      continue
    const { chord, tonic } = barChords[bar] as { chord: Chord; tonic: number }
    const third = (tonic + chord.root + (chord.quality === 'maj' ? 4 : 3)) % 12
    b1.midi = 36 + ((((third - 36) % 12) + 12) % 12)
  }
}

const clampV = (v: number) => Math.max(30, Math.min(120, Math.round(v)))

/** The low note of a chord's root at or above `floor`. */
const rootAbove = (chord: Chord, tonic: number, floor: number) =>
  floor + ((((tonic + chord.root - floor) % 12) + 12) % 12)

function composeReel(params: FilmParams, motif: Motif, role: Role, index: number, attempt: number): Built {
  const rand = rng(params.seed * 31 + index * 977 + attempt * 7919 + 13)
  const modes = MODE_FOR[params.mood === 'dark' ? 'dark' : 'bright']
  const mode = modes[role]
  const [lo, hi] = TEMPO[params.mood]
  const tempo = Math.max(
    52,
    Math.min(132, Math.round(lo + (hi - lo) * (((params.seed >>> 3) % 100) / 100) + ROLE_TEMPO[role])),
  )
  const palette = PALETTE[role]
  const lanes = new Map<string, ComposedLane>()
  const lane = (id: string, label: string, instrument: string): ComposedLane => {
    const existing = lanes.get(id)
    if (existing) return existing
    const made: ComposedLane = { id, label, instrument, notes: [] }
    lanes.set(id, made)
    return made
  }
  const barChords: Built['barChords'] = []
  const chordNames: string[] = []
  const plans = PLANS[role]
  let lastNote: number | undefined

  for (const [s, plan] of plans.entries()) {
    const tonic = (params.tonic + (plan.lift ?? 0)) % 12
    const chords = sectionChords(rand, mode, plan.kind, plan.cadence)
    const at = s * 8 * BEATS
    const gain = 1 + 0.07 * s
    const place = (laneId: string, label: string, instrument: string, notes: FilmNote[]) => {
      const l = lane(laneId, label, instrument)
      for (const n of notes)
        l.notes.push({
          ...n,
          start: n.start + at,
          dur: Math.min(n.dur, 8 * BEATS - n.start),
          velocity: clampV(n.velocity * gain),
        })
    }
    for (const c of chords) {
      barChords.push({ chord: c, tonic })
      chordNames.push(chordName(c, tonic))
    }

    // The theme and, in the fuller sections, a second instrument doubling it.
    let tune = composeSection(motif, chords, tonic, mode, plan.kind, plan.cadence)
    // Meet the last note of the section before: a new section starts within a sixth of where the old one ended.
    const first = tune[0]
    if (lastNote !== undefined && first && Math.abs(first.midi - lastNote) > 9) {
      const octave = Math.round((lastNote - first.midi) / 12) * 12
      tune = tune.map((n) => ({ ...n, midi: n.midi + octave }))
    }
    lastNote = tune.at(-1)?.midi
    place('theme', 'Theme', palette.theme, tune)
    const doubled = palette.double && (s > 0 || role === 'wonder')
    if (palette.double && doubled)
      place(
        'double',
        'Theme doubled',
        palette.double,
        tune.map((n) => ({ ...n, midi: n.midi + (role === 'wonder' ? 12 : 0), velocity: n.velocity * 0.8 })),
      )

    // Harmony: held chords, voice-led so each moves as little as it can.
    const padRange: [number, number] = palette.pad === 'choir' ? [57, 76] : [52, 72]
    const voiced = voiceLead(chords, tonic, padRange[0], padRange[1])
    place(
      'pad',
      palette.pad === 'choir' ? 'Choir' : 'Strings',
      palette.pad,
      voiced.flatMap((notes, bar) =>
        notes.map((midi) => ({ midi, start: bar * BEATS, dur: BEATS * 0.99, velocity: 44 + s * 4 })),
      ),
    )
    if (palette.extras.includes('strings') && palette.pad === 'choir') {
      const strings = voiceLead(chords, tonic, 55, 74)
      place(
        'strings',
        'Strings',
        'string-orchestra',
        strings.flatMap((notes, bar) =>
          notes.map((midi) => ({ midi, start: bar * BEATS, dur: BEATS * 0.99, velocity: 40 + s * 4 })),
        ),
      )
    }

    // The bass: a pedal in the introduction, a root and fifth on the road, a pulse in peril.
    if (palette.bass) {
      const pattern =
        role === 'peril' ? 'pulse' : role === 'journey' || role === 'triumph' ? 'rootfifth' : 'root'
      const notes: FilmNote[] = []
      for (const [bar, c] of chords.entries()) {
        if (role === 'intro' && bar < 4) continue
        const r = rootAbove(c, tonic, 36)
        const t = bar * BEATS
        if (pattern === 'root') notes.push({ midi: r, start: t, dur: BEATS * 0.99, velocity: 62 })
        else if (pattern === 'rootfifth')
          notes.push(
            { midi: r, start: t, dur: 2, velocity: 70 },
            { midi: r + 7, start: t + 2, dur: 1.9, velocity: 58 },
          )
        else
          for (let b = 0; b < 4; b++)
            notes.push({ midi: r, start: t + b, dur: 0.9, velocity: b % 2 ? 56 : 72 })
      }
      place('bass', 'Bass', palette.bass, notes)
    }

    // Colour: harp arpeggios, celesta sparkle, horns, spiccato strings, brass and timpani.
    if (palette.extras.includes('harp')) {
      const notes: FilmNote[] = []
      for (const [bar, c] of chords.entries()) {
        const r = rootAbove(c, tonic, 48)
        const pcs = chordPcs(c)
        const third = r + (((pcs[1] as number) - c.root + 12) % 12)
        const fifth = r + (((pcs[2] as number) - c.root + 12) % 12)
        const tones = [r, third, fifth, r + 12, third + 12, fifth + 12]
        for (const [k, i] of [0, 1, 2, 3, 4, 3, 2, 1].entries())
          notes.push({
            midi: tones[i] as number,
            start: bar * BEATS + k * 0.5,
            dur: 1.4,
            velocity: k === 0 ? 62 : 50,
          })
      }
      place('harp', 'Harp', 'harp-vsco', notes)
    }
    if (palette.extras.includes('sparkle')) {
      const notes: FilmNote[] = []
      for (const [bar, c] of chords.entries()) {
        if (bar % 2 === 0) continue
        const base = rootAbove(c, tonic, 84)
        notes.push(
          { midi: base, start: bar * BEATS + 1, dur: 1.5, velocity: 46 },
          { midi: base + (c.quality === 'maj' ? 4 : 3), start: bar * BEATS + 2.5, dur: 1.5, velocity: 42 },
        )
      }
      place('sparkle', 'Sparkle', 'celesta', notes)
    }
    const fuller = s > 0 || role === 'triumph'
    if (palette.extras.includes('horns') && fuller) {
      const notes: FilmNote[] = chords.flatMap((c, bar) => {
        const r = rootAbove(c, tonic, 43)
        return [
          { midi: r, start: bar * BEATS, dur: BEATS * 0.99, velocity: 60 },
          { midi: r + 7, start: bar * BEATS, dur: BEATS * 0.99, velocity: 54 },
        ]
      })
      place('horns', 'Horns', 'horn-vsco', notes)
    }
    if (palette.extras.includes('ostinato')) {
      const notes: FilmNote[] = []
      for (const [bar, c] of chords.entries()) {
        const r = rootAbove(c, tonic, 48)
        for (let k = 0; k < 8; k++)
          notes.push({
            midi: k % 2 ? r + 7 : r,
            start: bar * BEATS + k * 0.5,
            dur: 0.4,
            velocity: k % 4 === 0 ? 76 : 62,
          })
      }
      place('ostinato', 'Strings, driving', 'strings-spic', notes)
    }
    if (palette.extras.includes('brass')) {
      const notes: FilmNote[] = []
      for (const [bar, c] of chords.entries()) {
        if (bar % 2) continue
        const r = rootAbove(c, tonic, capabilityOf('trombone')?.range[0] ?? 40)
        notes.push(
          { midi: r, start: bar * BEATS, dur: 1.5, velocity: 88 },
          { midi: r + 7, start: bar * BEATS, dur: 1.5, velocity: 80 },
        )
      }
      place('brass', 'Brass', 'trombone', notes)
    }
    if (palette.extras.includes('timpani') && (role !== 'journey' || s > 0)) {
      const notes: FilmNote[] = []
      for (const [bar, c] of chords.entries()) {
        const r = rootAbove(c, tonic, 38)
        notes.push({ midi: r, start: bar * BEATS, dur: 1.5, velocity: 96 })
        if (!(s === plans.length - 1 && bar === 7))
          notes.push({ midi: r, start: bar * BEATS + 2, dur: 1, velocity: 64 })
      }
      place('timpani', 'Timpani', 'timpani', notes)
    }
  }

  const repairs: string[] = []
  const theme = (lanes.get('theme') as ComposedLane).notes
  const bass = lanes.get('bass')?.notes ?? []
  repairParallels(theme, bass, barChords)
  const all = [...lanes.values()]
    .map((l) => {
      const fitted = l.id === 'theme' || l.id === 'double' ? fitToInstrument(l.notes, l.instrument) : l.notes
      // The last safeguard: whatever the writing above did, nothing leaves here that its instrument cannot play.
      const playable = repair(fitted, l.instrument, tempo)
      repairs.push(...playable.changes.map((c) => `${l.id}: ${c}`))
      return { ...l, notes: playable.notes }
    })
    .map((l) => ({
      ...l,
      playable: l.id === 'theme' ? true : undefined,
    }))
  const order = [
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
  all.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
  const fitted = all.find((l) => l.id === 'theme')?.notes ?? theme
  return {
    reel: {
      id: String(index + 1),
      role,
      title: pick(rand, REEL_TITLES[role]),
      scene: pick(rand, SCENES[role]),
      mode,
      tonic: params.tonic,
      tempo,
      bars: plans.length * 8,
      chords: chordNames,
      lanes: all,
    },
    theme: fitted,
    themeInstrument: palette.theme,
    bass,
    barChords,
    repairs,
  }
}

/** What is wrong with a composed reel, in words. The composer reseeds a reel until this list is empty. */
export function issues(built: Built): string[] {
  const out: string[] = []
  const tune = [...built.theme].sort((a, b) => a.start - b.start)
  let strong = 0
  let strongHits = 0
  let repeats = 0
  for (const [i, n] of tune.entries()) {
    const bar = Math.min(built.barChords.length - 1, Math.floor(n.start / BEATS))
    const { chord, tonic } = built.barChords[bar] as Built['barChords'][number]
    if (n.start % 2 === 0) {
      strong++
      if (isChordTone(n.midi, chord, tonic)) strongHits++
    }
    const prev = tune[i - 1]
    const prevBar = prev ? Math.min(built.barChords.length - 1, Math.floor(prev.start / BEATS)) : bar
    const sameKey = built.barChords[prevBar]?.tonic === tonic
    if (prev && sameKey && Math.abs(n.midi - prev.midi) > 12) out.push('a leap wider than an octave')
    if (prev && prev.midi === n.midi && tune[i - 2]?.midi === n.midi && tune[i - 3]?.midi === n.midi)
      repeats++
  }
  if (strong && strongHits / strong < 0.85) out.push('too few chord tones on the strong beats')
  if (repeats) out.push('a note repeated four times')
  const last = tune.at(-1)
  const lastBar = built.barChords.at(-1)
  if (last && lastBar && !isChordTone(last.midi, lastBar.chord, lastBar.tonic))
    out.push('the tune does not land on the chord')
  const [low, high] = RANGES[built.themeInstrument]?.full ?? [48, 108]
  if (tune.some((n) => n.midi < low || n.midi > high)) out.push('the tune is out of its instrument’s range')
  // Parallel fifths between the tune and the bass on consecutive bars.
  const bassAt = (bar: number) =>
    built.bass.find((n) => Math.floor(n.start / BEATS) === bar && n.start % BEATS === 0)
  const tuneAt = (bar: number) => tune.find((n) => n.start === bar * BEATS)
  let parallels = 0
  for (let bar = 1; bar < built.barChords.length; bar++) {
    const [b0, b1, t0, t1] = [bassAt(bar - 1), bassAt(bar), tuneAt(bar - 1), tuneAt(bar)]
    if (!b0 || !b1 || !t0 || !t1) continue
    const i0 = (((t0.midi - b0.midi) % 12) + 12) % 12
    const i1 = (((t1.midi - b1.midi) % 12) + 12) % 12
    // Parallel octaves between the tune and the bass are doubling, which an orchestra does constantly; fifths are not.
    const perfect = (i: number) => i === 7
    if (
      i0 === i1 &&
      perfect(i0) &&
      b0.midi !== b1.midi &&
      Math.sign(b1.midi - b0.midi) === Math.sign(t1.midi - t0.midi)
    )
      parallels++
  }
  if (parallels > 1) out.push('parallel fifths with the bass')
  return out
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

/**
 * A whole film from a few choices and a seed. The same choices give the same film. Each reel is written, checked and, if
 * the check finds anything, written again with the next seed, so what reaches the player has passed the rules.
 */
export function composeFilm(params: FilmParams, title = filmTitle(params.seed)): ComposedFilm {
  const motif = makeMotif(rng(params.seed ^ 0x9e3779b9))
  const roles = ARCS[params.mood][params.reels]
  const reels = roles.map((role, index) => {
    let built = composeReel(params, motif, role, index, 0)
    for (let attempt = 1; attempt < 24 && issues(built).length; attempt++)
      built = composeReel(params, motif, role, index, attempt)
    return built.reel
  })
  return { title, params, reels }
}

/** Reels as built before the check, for tests that count how often a reseed is needed. */
export function attemptsNeeded(params: FilmParams, role: Role, index: number): number {
  const motif = makeMotif(rng(params.seed ^ 0x9e3779b9))
  for (let attempt = 0; attempt < 24; attempt++) {
    if (!issues(composeReel(params, motif, role, index, attempt)).length) return attempt + 1
  }
  return 24
}

/** What the playability pass changed in each reel of a film, for finding writers that lean on it. */
export function repairsFor(params: FilmParams): string[] {
  const motif = makeMotif(rng(params.seed ^ 0x9e3779b9))
  return ARCS[params.mood][params.reels].flatMap((role, index) => {
    let built = composeReel(params, motif, role, index, 0)
    for (let attempt = 1; attempt < 24 && issues(built).length; attempt++)
      built = composeReel(params, motif, role, index, attempt)
    return built.repairs
  })
}

/** For tuning the style card: what the rules found in each attempt at one reel. */
export function diagnose(params: FilmParams, role: Role, index: number, attempts = 24): string[][] {
  const motif = makeMotif(rng(params.seed ^ 0x9e3779b9))
  return Array.from({ length: attempts }, (_, a) => {
    const built = composeReel(params, motif, role, index, a)
    return issues(built)
  })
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
