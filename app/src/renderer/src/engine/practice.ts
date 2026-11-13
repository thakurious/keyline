import type { SessionConfig, SessionItem } from '@/stores/session'
import type { GeneratorSpec } from './generators/spec'
import { pick, rng, shuffle } from './random'
import { CIRCLE, type KeyId, keyName, parseKey } from './theory/key'
import { SCALE_LABEL, type ScaleName } from './theory/scale'

export type DrillKind = 'chords' | 'scales' | 'progressions' | 'ear' | 'melody'
export type ChordSet = 'triads' | 'primary' | 'sevenths' | 'borrowed'
export type Difficulty = 'gentle' | 'steady' | 'demanding' | 'expert'

/** Everything the Practice page lets the player choose. Plain data, so it can be saved as a preset. */
export interface DrillConfig {
  kind: DrillKind
  keys: KeyId[]
  /** Keys visited at random, or in order round the circle of fifths. */
  order: 'random' | 'circle'
  chordSet: ChordSet
  /** Inversions allowed: 0 root, 1 first, 2 second, 3 third (sevenths only). */
  positions: number[]
  call: 'symbol' | 'numeral' | 'both'
  /** Minor keys: major V and vii° from the harmonic minor. */
  raisedSeventh: boolean
  /** Chords and progressions are accepted in any octave unless this is on. */
  exactOctave: boolean
  scale: 'own' | ScaleName
  octaves: 1 | 2
  direction: 'up' | 'down' | 'updown'
  hand: 'right' | 'left'
  progressions: string[]
  voicing: 'block' | 'voiceLed'
  /** Ear phrases and melodies: notes per phrase. */
  phraseLength: number
  leaps: boolean
  mode: 'wait' | 'tempo'
  tempo: number
  /** Chords, scales, progressions or phrases in the whole drill. */
  length: number
  difficulty: Difficulty
}

export const DEFAULT_DRILL: DrillConfig = {
  kind: 'chords',
  keys: ['C', 'G', 'F'],
  order: 'random',
  chordSet: 'triads',
  positions: [0, 1],
  call: 'both',
  raisedSeventh: true,
  exactOctave: false,
  scale: 'own',
  octaves: 1,
  direction: 'updown',
  hand: 'right',
  progressions: ['I-V-vi-IV', 'i-bVI-bIII-bVII'],
  voicing: 'voiceLed',
  phraseLength: 4,
  leaps: false,
  mode: 'wait',
  tempo: 72,
  length: 20,
  difficulty: 'steady',
}

/** Progressions worth having under the fingers, with the mode of key they belong to. */
export const PROGRESSIONS: { id: string; mode: 'major' | 'minor'; name: string }[] = [
  { id: 'I-V-vi-IV', mode: 'major', name: 'The pop axis' },
  { id: 'vi-IV-I-V', mode: 'major', name: 'The same loop, starting on vi' },
  { id: 'I-vi-IV-V', mode: 'major', name: 'The fifties' },
  { id: 'I-IV-V-I', mode: 'major', name: 'The plain cadence' },
  { id: 'ii-V-I', mode: 'major', name: 'Two–five–one' },
  { id: 'I-bVI-bVII-I', mode: 'major', name: 'The heroic lift' },
  { id: 'i-bVI-bIII-bVII', mode: 'minor', name: 'The epic loop' },
  { id: 'i-iv-bVII-bIII', mode: 'minor', name: 'The epic loop’s cousin' },
  { id: 'i-bVII-bVI-V', mode: 'minor', name: 'The Andalusian descent' },
  { id: 'i-iv-V-i', mode: 'minor', name: 'The minor cadence' },
  // Colours from the Mood Codex.
  { id: 'I-II', mode: 'major', name: 'The Lydian lift' },
  { id: 'I-bVII-IV-I', mode: 'major', name: 'Mixolydian heroism' },
  { id: 'I-iv-I', mode: 'major', name: 'The borrowed four' },
  { id: 'I-bVI', mode: 'major', name: 'The sudden wide shot' },
  { id: 'I-III', mode: 'major', name: 'The bright surprise' },
  { id: 'Isus4-I-Vsus4-V', mode: 'major', name: 'Suspensions resolving' },
  { id: 'I-IV/1-V/1-I', mode: 'major', name: 'Over a tonic pedal' },
  { id: 'i-IV', mode: 'minor', name: 'The Dorian lift' },
  { id: 'i-bII', mode: 'minor', name: 'The Phrygian step' },
  { id: 'i-iv-V-I', mode: 'minor', name: 'The Picardy ending' },
  { id: 'i5-bVI5-bVII5-i5', mode: 'minor', name: 'Open fifths' },
  { id: 'iadd9-bVIadd9', mode: 'minor', name: 'Soft clusters' },
]

export const PRACTICE_SCALES: ScaleName[] = [
  'harmonicMinor',
  'melodicMinor',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'phrygianDominant',
  'blues',
  'wholeTone',
  'octatonic',
  'majorPentatonic',
  'minorPentatonic',
]

/** Borrowed from the parallel minor, which is where film music gets most of its colour. */
const BORROWED = ['bIII', 'iv', 'bVI', 'bVII']

export const DIFFICULTY_TEXT: Record<Difficulty, string> = {
  gentle: 'lights up every key for you and accepts the notes in any octave. Use it for anything new.',
  steady:
    'lights up the keys for the first three steps of each exercise, then shows only the name, so you start finding the shapes yourself.',
  demanding: 'shows only the name from the start. Your hands have to know where the notes are.',
  expert:
    'shows only the name, and every note has to be in the octave written. This is how you play in a session.',
}

const STEPS_PER_EXERCISE = { chords: 5, scales: 1, progressions: 1, ear: 1, melody: 1 }

export function prettyNumerals(id: string): string {
  return id.replace(/b/g, '♭').replace(/-/g, '–')
}

function keyMode(k: KeyId): 'major' | 'minor' {
  return k.endsWith('m') ? 'minor' : 'major'
}

/** The keys in the order the drill visits them, repeated as often as needed. */
function keyCycle(cfg: DrillConfig, n: number, random: () => number): KeyId[] {
  const circle = CIRCLE.flatMap((c) => [c.major, c.minor])
  const base =
    cfg.order === 'circle'
      ? [...cfg.keys].sort((a, b) => circle.indexOf(a) - circle.indexOf(b))
      : shuffle(random, cfg.keys)
  const out: KeyId[] = []
  while (out.length < n && base.length) {
    out.push(...(cfg.order === 'circle' || out.length === 0 ? base : shuffle(random, base)))
  }
  return out.slice(0, n)
}

/** Whether the settings make a drill at all, and if not, what to change. */
export function drillProblem(cfg: DrillConfig): string | undefined {
  if (!cfg.keys.length) return 'Choose at least one key.'
  if (cfg.kind === 'chords') {
    if (!cfg.positions.length) return 'Choose at least one position.'
    // A triad has no third inversion, so with only that ticked there would be nothing to play.
    if (cfg.chordSet !== 'sevenths' && cfg.chordSet !== 'borrowed' && !cfg.positions.some((p) => p < 3))
      return 'Triads have no third inversion. Choose root position, first or second inversion.'
    if (cfg.chordSet === 'borrowed' && !cfg.keys.some((k) => keyMode(k) === 'major'))
      return 'Borrowed chords come from the minor into a major key, so choose at least one major key.'
  }
  if (cfg.kind === 'progressions') {
    if (!cfg.progressions.length) return 'Choose at least one progression.'
    if (!progressionPairs(cfg).length)
      return 'None of the chosen progressions fits the chosen keys. Major-key progressions need a major key, and minor ones a minor key.'
  }
  return undefined
}

function progressionPairs(cfg: DrillConfig): { key: KeyId; numerals: string }[] {
  return cfg.keys.flatMap((key) =>
    PROGRESSIONS.filter((p) => cfg.progressions.includes(p.id) && p.mode === keyMode(key)).map((p) => ({
      key,
      numerals: p.id,
    })),
  )
}

/** Random stepwise melodies in the vault's grammar, beginning on a chord note and coming home to the tonic. */
function melodyTokens(random: () => number, notes: number, leaps: boolean): string {
  let degree = pick(random, [1, 3, 5])
  const out: number[] = [degree]
  for (let i = 1; i < notes; i++) {
    if (i === notes - 1) {
      out.push(degree > 4 ? 8 : 1)
      break
    }
    const step = leaps && random() < 0.35 ? pick(random, [-3, -2, 2, 3]) : pick(random, [-1, 1])
    degree = Math.min(8, Math.max(1, degree + step))
    out.push(degree)
  }
  return out
    .map((d, i) => {
      const dur = i === out.length - 1 ? 'h' : random() < 0.2 ? 'h' : 'q'
      return d === 8 ? `1^/${dur}` : `${d}/${dur}`
    })
    .join(' ')
}

function chordSpecs(cfg: DrillConfig, random: () => number): GeneratorSpec[] {
  const per = STEPS_PER_EXERCISE.chords
  const groups = Math.max(1, Math.ceil(cfg.length / per))
  const keys = cfg.chordSet === 'borrowed' ? cfg.keys.filter((k) => keyMode(k) === 'major') : cfg.keys
  return keyCycle({ ...cfg, keys }, groups, random).map((key, i) => {
    const count = Math.min(per, cfg.length - i * per)
    if (cfg.chordSet === 'borrowed') {
      const numerals = Array.from({ length: count }, () => pick(random, BORROWED))
      return { kind: 'progression', key, numerals, voicing: 'block', beatsPerChord: 4 }
    }
    const seventh = cfg.chordSet === 'sevenths'
    return {
      kind: 'diatonic',
      key,
      degrees: cfg.chordSet === 'primary' ? [1, 4, 5] : [1, 2, 3, 4, 5, 6, 7],
      size: seventh ? 'seventh' : 'triad',
      inversions: cfg.positions.filter((p) => seventh || p < 3).length
        ? cfg.positions.filter((p) => seventh || p < 3)
        : [0],
      order: 'random',
      count,
      raisedSeventh: cfg.raisedSeventh,
      call: cfg.call,
    }
  })
}

function specs(cfg: DrillConfig, random: () => number): GeneratorSpec[] {
  switch (cfg.kind) {
    case 'chords':
      return chordSpecs(cfg, random)
    case 'scales':
      return keyCycle(cfg, cfg.length, random).map((key) => ({
        kind: 'scale',
        key,
        scale: cfg.scale === 'own' ? undefined : cfg.scale,
        octaves: cfg.octaves,
        hand: cfg.hand,
        direction: cfg.direction,
      }))
    case 'progressions': {
      const pairs = progressionPairs(cfg)
      const order = cfg.order === 'circle' ? pairs : shuffle(random, pairs)
      return Array.from({ length: cfg.length }, (_, i) => {
        const p = order[i % order.length] as { key: KeyId; numerals: string }
        return {
          kind: 'progression',
          key: p.key,
          numerals: p.numerals.split('-'),
          voicing: cfg.voicing,
          repeat: 2,
        }
      })
    }
    case 'ear':
      return keyCycle(cfg, cfg.length, random).map((key) => ({
        kind: 'echo',
        key,
        length: cfg.phraseLength,
        maxLeap: cfg.leaps ? 4 : 2,
      }))
    case 'melody':
      return keyCycle(cfg, cfg.length, random).map((key) => ({
        kind: 'melody',
        key,
        tokens: melodyTokens(random, Math.max(4, cfg.phraseLength * 2), cfg.leaps),
        title: `A short melody in ${keyName(parseKey(key))}`,
      }))
  }
}

/** Hints only make sense where there is a name to play from. */
export function usesDifficulty(kind: DrillKind): boolean {
  return kind === 'chords' || kind === 'scales' || kind === 'progressions'
}

/** The drill as a playable session. The seed decides the order, so the preview and the drill agree. */
export function buildDrill(cfg: DrillConfig, seed: number): SessionConfig {
  const random = rng(seed)
  const difficulty = usesDifficulty(cfg.kind) ? cfg.difficulty : 'gentle'
  const octave =
    cfg.kind === 'chords' || cfg.kind === 'progressions'
      ? cfg.exactOctave || difficulty === 'expert'
        ? ('exact' as const)
        : ('pitchClass' as const)
      : undefined
  const items: SessionItem[] = specs(cfg, random).map((spec) => ({
    spec,
    octave,
    mode: cfg.kind === 'ear' ? 'wait' : undefined,
    tempo: cfg.mode === 'tempo' ? cfg.tempo : undefined,
  }))
  return {
    title: drillTitle(cfg),
    subtitle: 'Practice',
    items,
    mode: cfg.mode,
    allowTempo: true,
    returnTo: '/practice',
    kind: 'practice',
    hints: difficulty === 'gentle' ? 'all' : difficulty === 'steady' ? 'first' : 'name',
  }
}

const KIND_TITLE: Record<DrillKind, string> = {
  chords: 'Chords',
  scales: 'Scales',
  progressions: 'Progressions',
  ear: 'Ear to keys',
  melody: 'Melody',
}

function keysText(keys: KeyId[]): string {
  if (keys.length > 3) {
    const majors = keys.filter((k) => keyMode(k) === 'major').length
    const minors = keys.length - majors
    return `${[majors && `${majors} major`, minors && `${minors} minor`].filter(Boolean).join(' and ')} keys`
  }
  return keys.map((k) => keyName(parseKey(k))).join(', ')
}

export function drillTitle(cfg: DrillConfig): string {
  return `${KIND_TITLE[cfg.kind]} · ${keysText(cfg.keys)}`
}

/** A one-line summary for the list of saved drills. */
export function drillMeta(cfg: DrillConfig): string {
  const parts: string[] = [KIND_TITLE[cfg.kind], keysText(cfg.keys)]
  if (cfg.kind === 'chords') parts.push(CHORD_SET_TEXT[cfg.chordSet].short)
  if (cfg.kind === 'progressions') parts.push(cfg.progressions.map(prettyNumerals).join(', '))
  if (cfg.kind !== 'ear') parts.push(cfg.mode === 'tempo' ? `tempo ${cfg.tempo}` : 'wait mode')
  return parts.join(' · ')
}

const CHORD_SET_TEXT: Record<ChordSet, { short: string; long: string }> = {
  triads: { short: 'all seven triads', long: 'the seven chords of' },
  primary: { short: 'I, IV and V', long: 'the three primary chords, I, IV and V, of' },
  sevenths: { short: 'seventh chords', long: 'the seven seventh chords of' },
  borrowed: {
    short: 'borrowed chords',
    long: 'the chords borrowed from the minor (♭III, iv, ♭VI and ♭VII) in',
  },
}

const POSITION_NAMES = ['root position', 'first inversion', 'second inversion', 'third inversion']

function list(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} or ${items.at(-1)}`
}

/** What the drill will ask for, the way a teacher would explain it before you start. */
export function describeDrill(cfg: DrillConfig): string {
  const keys = keysText(cfg.keys)
  const order =
    cfg.order === 'circle' ? 'working round the circle of fifths' : 'with the keys in random order'
  const pace =
    cfg.mode === 'wait'
      ? 'The lane waits for you, so aim to get each one right first time rather than quickly.'
      : `It runs at ${cfg.tempo} BPM. If that feels rushed, slow it down: clean and slow beats fast and messy.`
  switch (cfg.kind) {
    case 'chords': {
      if (cfg.chordSet === 'borrowed') {
        return `You will get ${cfg.length} chords, five at a time in each key, from ${CHORD_SET_TEXT.borrowed.long} ${keysText(cfg.keys.filter((k) => keyMode(k) === 'major'))}. They come in root position, so you can concentrate on hearing how each one darkens the key. ${pace}`
      }
      const positions = cfg.positions
        .filter((p) => cfg.chordSet === 'sevenths' || p < 3)
        .map((p) => POSITION_NAMES[p] as string)
      return `You will get ${cfg.length} chords, five at a time in each key, ${order}. They are picked from ${CHORD_SET_TEXT[cfg.chordSet].long} ${keys}, and each one comes in ${list(positions)}. ${pace}`
    }
    case 'scales': {
      const scale =
        cfg.scale === 'own'
          ? 'the scale of each key'
          : `the ${SCALE_LABEL[cfg.scale]} scale on each key’s tonic`
      const dir = { up: 'going up', down: 'coming down', updown: 'up and back down' }[cfg.direction]
      return `You will play ${cfg.length} ${cfg.length === 1 ? 'scale' : 'scales'} from ${keys}, ${order}: ${scale}, ${cfg.octaves === 2 ? 'two octaves' : 'one octave'} ${dir}, with your ${cfg.hand} hand. Keep the fingering the same every time; that is what makes a scale automatic. ${pace}`
    }
    case 'progressions': {
      const names = cfg.progressions.map(prettyNumerals)
      const voicing =
        cfg.voicing === 'voiceLed'
          ? 'voice-led, so each chord moves to the nearest notes of the next'
          : 'as block chords in root position'
      return `You will play ${cfg.length} ${cfg.length === 1 ? 'progression' : 'progressions'} (${list(names)}) in ${keys}, each one twice through, ${voicing}. These are the loops you will reach for when you sketch a cue, so the aim is to play them without thinking. ${pace}`
    }
    case 'ear':
      return `You will hear ${cfg.length} short ${cfg.length === 1 ? 'phrase' : 'phrases'} of ${cfg.phraseLength} notes in ${keys}, and play each one back. ${cfg.leaps ? 'Some move by leaps as well as steps.' : 'They move by step, never by leap.'} Sing it in your head before you touch the keys; you can hear it again as often as you like.`
    case 'melody':
      return `You will play ${cfg.length} short ${cfg.length === 1 ? 'melody' : 'melodies'} in ${keys}, each one new. ${cfg.leaps ? 'Some notes leap a third or a fourth.' : 'They move by step.'} Think of them as lines a solo instrument might play over your chords. ${pace}`
  }
}

/**
 * A drill made from what the player already knows: keys they have played somewhere, settings that suit them.
 * Falls back to the first ring of keys for a new player.
 */
export function surpriseDrill(knownKeys: KeyId[], seed: number): DrillConfig {
  const random = rng(seed)
  const pool = knownKeys.length ? knownKeys : ['C', 'G', 'F', 'Am']
  const keys = shuffle(random, pool).slice(0, Math.min(pool.length, 2 + Math.floor(random() * 3)))
  const kind = pick(random, ['chords', 'chords', 'scales', 'progressions', 'ear'] as DrillKind[])
  const majors = keys.filter((k) => keyMode(k) === 'major')
  return {
    ...DEFAULT_DRILL,
    kind,
    keys,
    order: pick(random, ['random', 'circle'] as const),
    chordSet: pick(random, [
      'triads',
      'triads',
      'primary',
      ...(majors.length ? (['borrowed'] as const) : []),
    ]),
    positions: pick(random, [[0], [0, 1], [0, 1, 2]]),
    progressions: PROGRESSIONS.filter((p) => keys.some((k) => keyMode(k) === p.mode))
      .map((p) => p.id)
      .filter(() => random() < 0.5)
      .slice(0, 3)
      .concat(keys.some((k) => keyMode(k) === 'minor') ? ['i-bVI-bIII-bVII'] : ['I-V-vi-IV'])
      .filter((id, i, all) => all.indexOf(id) === i),
    length: kind === 'chords' ? 15 : kind === 'scales' ? keys.length * 2 : 6,
    difficulty: pick(random, ['gentle', 'steady', 'steady', 'demanding'] as Difficulty[]),
  }
}
