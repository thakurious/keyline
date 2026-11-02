import { parseNoteName } from '@/lib/music'
import manifest from '../../../../scripts/samples.manifest.json'
import packs from './packs.json'

/** A set of samples used for part of the keyboard. */
export interface Zone {
  folder: string
  /** Inclusive MIDI range this zone plays. */
  from: number
  to: number
}

export interface InstrumentDef {
  id: string
  label: string
  family: 'Keys' | 'Strings' | 'Woodwinds' | 'Brass' | 'Plucked' | 'Percussion' | 'Reward'
  /** A reward (docs/03 §9.9): the Cue that unlocks it, passed at 1★. Every other instrument is free from the start. */
  unlockedBy?: { mission: string; title: string }
  zones: Zone[]
  /** Seconds. */
  attack: number
  release: number
  /** Level trim so every instrument sits at a similar loudness. */
  gain: number
  /** Brightens the sound as velocity rises (piano-like). */
  velocityFilter: boolean
}

const ALL: Zone = { folder: '', from: 0, to: 127 }
const zone = (folder: string, from = 0, to = 127): Zone => ({ ...ALL, folder, from, to })

/** An instrument made of one or more packs; `from`/`to` split the keyboard between them like a section does. */
function ensemble(
  id: string,
  label: string,
  family: InstrumentDef['family'],
  parts: [folder: string, from?: number, to?: number][],
  options: Partial<Pick<InstrumentDef, 'attack' | 'release' | 'gain'>> = {},
): InstrumentDef {
  return {
    id,
    label,
    family,
    zones: parts.map(([folder, from, to]) => zone(folder, from, to)),
    attack: options.attack ?? 0.03,
    release: options.release ?? 0.3,
    gain: options.gain ?? 0.8,
    velocityFilter: false,
  }
}

const SOFT = { attack: 0.06, release: 0.45 }
const SHORT = { attack: 0.004, release: 0.18 }
const RING = { attack: 0.003, release: 0.9 }

const ORCHESTRA: InstrumentDef[] = [
  ensemble(
    'string-orchestra',
    'String orchestra',
    'Strings',
    [
      ['basses', 0, 39],
      ['cellos', 40, 54],
      ['violas', 55, 66],
      ['violins', 67, 127],
    ],
    SOFT,
  ),
  ensemble('violins', 'Violins (section)', 'Strings', [['violins']], SOFT),
  ensemble('violas', 'Violas (section)', 'Strings', [['violas']], SOFT),
  ensemble('cellos', 'Cellos (section)', 'Strings', [['cellos']], SOFT),
  ensemble('basses', 'Double basses (section)', 'Strings', [['basses']], SOFT),
  ensemble('solo-violin', 'Solo violin', 'Strings', [['solo-violin']], SOFT),
  ensemble(
    'strings-pizz',
    'Strings, pizzicato',
    'Strings',
    [
      ['basses-pizz', 0, 39],
      ['cellos-pizz', 40, 54],
      ['violas-pizz', 55, 66],
      ['violins-pizz', 67, 127],
    ],
    SHORT,
  ),
  ensemble(
    'strings-trem',
    'Strings, tremolo',
    'Strings',
    [
      ['basses-trem', 0, 39],
      ['cellos-trem', 40, 54],
      ['violas-trem', 55, 66],
      ['violins-trem', 67, 127],
    ],
    SOFT,
  ),
  ensemble(
    'strings-spic',
    'Strings, spiccato',
    'Strings',
    [
      ['cellos-spic', 0, 59],
      ['violins-spic', 60, 127],
    ],
    SHORT,
  ),
  ensemble('piccolo', 'Piccolo', 'Woodwinds', [['piccolo']], { attack: 0.02 }),
  ensemble('flute-vsco', 'Flute (orchestral)', 'Woodwinds', [['flute-vsco']], { attack: 0.04 }),
  ensemble('oboe', 'Oboe', 'Woodwinds', [['oboe']], { attack: 0.03 }),
  ensemble('clarinet-vsco', 'Clarinet (orchestral)', 'Woodwinds', [['clarinet-vsco']], { attack: 0.04 }),
  ensemble('bassoon', 'Bassoon', 'Woodwinds', [['bassoon']], { attack: 0.04 }),
  ensemble('flute-stac', 'Flute, staccato', 'Woodwinds', [['flute-stac']], SHORT),
  ensemble('oboe-stac', 'Oboe, staccato', 'Woodwinds', [['oboe-stac']], SHORT),
  ensemble('clarinet-stac', 'Clarinet, staccato', 'Woodwinds', [['clarinet-stac']], SHORT),
  ensemble('horn-vsco', 'French horn (orchestral)', 'Brass', [['horn-vsco']], { attack: 0.05 }),
  ensemble('horn-muted', 'French horn, muted', 'Brass', [['horn-muted']], { attack: 0.05 }),
  ensemble('trumpet-vsco', 'Trumpet (orchestral)', 'Brass', [['trumpet-vsco']], { attack: 0.03 }),
  ensemble('trumpet-muted', 'Trumpet, straight mute', 'Brass', [['trumpet-muted']], { attack: 0.03 }),
  ensemble('trumpet-harmon', 'Trumpet, harmon mute', 'Brass', [['trumpet-harmon']], { attack: 0.03 }),
  ensemble('trombone', 'Trombone', 'Brass', [['trombone']], { attack: 0.05 }),
  ensemble('tuba', 'Tuba', 'Brass', [['tuba']], { attack: 0.06 }),
  ensemble('harp-vsco', 'Harp (orchestral)', 'Plucked', [['harp-vsco']], { attack: 0.002, release: 0.8 }),
  ensemble('timpani', 'Timpani', 'Percussion', [['timpani']], { attack: 0.002, release: 0.6 }),
  ensemble('glockenspiel', 'Glockenspiel', 'Percussion', [['glockenspiel']], RING),
  ensemble('xylophone', 'Xylophone', 'Percussion', [['xylophone-vsco']], { attack: 0.002, release: 0.25 }),
  ensemble('marimba', 'Marimba', 'Percussion', [['marimba']], { attack: 0.002, release: 0.4 }),
  ensemble('tubular-bells', 'Tubular bells', 'Percussion', [['tubular-bells']], RING),
  ensemble('organ', 'Pipe organ', 'Keys', [['organ']], { attack: 0.02, release: 0.25 }),
  ensemble('organ-soft', 'Pipe organ, soft', 'Keys', [['organ-soft']], { attack: 0.03, release: 0.3 }),
  ensemble('upright-piano', 'Upright piano', 'Keys', [['upright-piano']], { attack: 0.003, release: 0.35 }),
  ensemble('upright-piano-2', 'Upright piano (mellow)', 'Keys', [['upright-piano-2']], {
    attack: 0.003,
    release: 0.35,
  }),
]

export const INSTRUMENTS: InstrumentDef[] = [
  {
    id: 'piano',
    label: 'Grand piano',
    family: 'Keys',
    zones: [zone('piano')],
    attack: 0.002,
    release: 0.35,
    gain: 0.9,
    velocityFilter: true,
  },
  {
    id: 'strings',
    label: 'Strings (cello and violin)',
    family: 'Strings',
    // Basses under E2, celli up to F♯3, violins from G3: the way a string section divides the range.
    zones: [zone('contrabass', 0, 39), zone('cello', 40, 54), zone('violin', 55, 127)],
    attack: 0.05,
    release: 0.4,
    gain: 0.8,
    velocityFilter: false,
  },
  {
    id: 'violin',
    label: 'Violin',
    family: 'Strings',
    zones: [zone('violin')],
    attack: 0.04,
    release: 0.35,
    gain: 0.75,
    velocityFilter: false,
  },
  {
    id: 'cello',
    label: 'Cello',
    family: 'Strings',
    zones: [zone('cello')],
    attack: 0.04,
    release: 0.35,
    gain: 0.85,
    velocityFilter: false,
  },
  {
    id: 'contrabass',
    label: 'Contrabass',
    family: 'Strings',
    zones: [zone('contrabass')],
    attack: 0.05,
    release: 0.35,
    gain: 0.9,
    velocityFilter: false,
  },
  {
    id: 'flute',
    label: 'Flute',
    family: 'Woodwinds',
    zones: [zone('flute')],
    attack: 0.03,
    release: 0.25,
    gain: 0.8,
    velocityFilter: false,
  },
  {
    id: 'clarinet',
    label: 'Clarinet',
    family: 'Woodwinds',
    zones: [zone('clarinet')],
    attack: 0.03,
    release: 0.25,
    gain: 0.8,
    velocityFilter: false,
  },
  {
    id: 'french-horn',
    label: 'French horn',
    family: 'Brass',
    zones: [zone('french-horn')],
    attack: 0.04,
    release: 0.3,
    gain: 0.85,
    velocityFilter: false,
  },
  {
    id: 'trumpet',
    label: 'Trumpet',
    family: 'Brass',
    zones: [zone('trumpet')],
    attack: 0.02,
    release: 0.25,
    gain: 0.7,
    velocityFilter: false,
  },
  {
    id: 'harp',
    label: 'Harp',
    family: 'Plucked',
    zones: [zone('harp')],
    attack: 0.002,
    release: 0.6,
    gain: 0.85,
    velocityFilter: false,
  },
  // The orchestra: CC0 recordings from VSCO 2 Community Edition (see resources/CREDITS.md), built by scripts/build-packs.mjs.
  ...ORCHESTRA,
  // Rewards (docs/03 §9.9). There is no celesta or choir in the sample libraries Keyline uses, so each is a blend of
  // what there is: bells (a xylophone above a harp) and a breathy reed with a slow attack.
  {
    id: 'celesta',
    label: 'Celesta',
    family: 'Reward',
    unlockedBy: { mission: '3.C', title: 'The Letter' },
    zones: [zone('harp', 0, 66), zone('xylophone', 67)],
    attack: 0.002,
    release: 0.9,
    gain: 0.8,
    velocityFilter: false,
  },
  {
    id: 'choir',
    label: 'Choir',
    family: 'Reward',
    unlockedBy: { mission: '5.C', title: 'Main Titles' },
    zones: [zone('harmonium')],
    attack: 0.28,
    release: 0.9,
    gain: 0.8,
    velocityFilter: false,
  },
]

export function instrumentById(id: string): InstrumentDef {
  return INSTRUMENTS.find((i) => i.id === id) ?? (INSTRUMENTS[0] as InstrumentDef)
}

export interface SampleRef {
  folder: string
  file: string
  midi: number
  /** Where the file lives under the asset folder, e.g. `samples/cello/C3.mp3` or `packs/oboe/70.ogg`. */
  path: string
}

/** Every sample file available for a folder: a built pack (resources/packs) or the downloaded, checked manifest. */
export function samplesFor(folder: string): SampleRef[] {
  const pack = (packs as Record<string, { file: string; key: number }[]>)[folder]
  if (pack)
    return pack
      .map((p) => ({ folder, file: p.file, midi: p.key, path: `packs/${folder}/${p.file}` }))
      .sort((a, b) => a.midi - b.midi)
  return manifest.files
    .filter((f) => f.path.startsWith(`${folder}/`))
    .map((f) => {
      const file = f.path.slice(folder.length + 1)
      return { folder, file, midi: parseNoteName(file.replace(/\.mp3$/, '')), path: `samples/${f.path}` }
    })
    .filter((s): s is SampleRef => s.midi !== undefined)
    .sort((a, b) => a.midi - b.midi)
}

/** The sample closest in pitch, and how far it must be re-pitched. */
export function nearestSample<T extends { midi: number }>(samples: T[], midi: number): T | undefined {
  let best: T | undefined
  for (const s of samples) {
    if (!best || Math.abs(s.midi - midi) < Math.abs(best.midi - midi)) best = s
  }
  return best
}

export function zoneFor(def: InstrumentDef, midi: number): Zone {
  return (
    def.zones.find((z) => midi >= z.from && midi <= z.to) ??
    def.zones.reduce((a, b) =>
      Math.abs(midi - (a.from + a.to) / 2) < Math.abs(midi - (b.from + b.to) / 2) ? a : b,
    )
  )
}

/** Loudness for a velocity. A gentle curve so soft playing stays audible but clearly softer. */
export function velocityGain(velocity: number): number {
  const v = Math.max(0, Math.min(127, velocity)) / 127
  return 0.12 + 0.88 * v ** 1.7
}
