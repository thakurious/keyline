import type { ModeName } from './harmony'

/**
 * The fantasy style card: everything the composer knows about the genre, written by hand. The composer never invents
 * material of its own; it chooses from, and varies, what is here. Add a genre by writing another card.
 */

export type Mood = 'wonder' | 'adventure' | 'dark'
export type Role = 'intro' | 'journey' | 'wonder' | 'peril' | 'triumph'

export const MOODS: { id: Mood; label: string; blurb: string }[] = [
  { id: 'wonder', label: 'Wonder', blurb: 'Open skies and bright harp: a world seen for the first time.' },
  { id: 'adventure', label: 'Adventure', blurb: 'A brisk road, a heroic tune and a destination.' },
  { id: 'dark', label: 'Dark', blurb: 'Old stone, low strings and a long shadow.' },
]

/** The shape of the film: which kind of reel comes in which order, for three, four or five reels. */
export const ARCS: Record<Mood, Record<3 | 4 | 5, Role[]>> = {
  wonder: {
    3: ['intro', 'wonder', 'triumph'],
    4: ['intro', 'journey', 'wonder', 'triumph'],
    5: ['intro', 'journey', 'wonder', 'peril', 'triumph'],
  },
  adventure: {
    3: ['journey', 'peril', 'triumph'],
    4: ['intro', 'journey', 'peril', 'triumph'],
    5: ['intro', 'journey', 'peril', 'journey', 'triumph'],
  },
  dark: {
    3: ['intro', 'peril', 'triumph'],
    4: ['intro', 'journey', 'peril', 'triumph'],
    5: ['intro', 'journey', 'wonder', 'peril', 'triumph'],
  },
}

/** The scale each kind of reel is written in, for a major mood and for the dark one. */
export const MODE_FOR: Record<'bright' | 'dark', Record<Role, ModeName>> = {
  bright: { intro: 'major', journey: 'major', wonder: 'lydian', peril: 'aeolian', triumph: 'major' },
  dark: { intro: 'aeolian', journey: 'dorian', wonder: 'dorian', peril: 'aeolian', triumph: 'aeolian' },
}

/** Tempo for each mood, in BPM, and how each kind of reel moves it. */
export const TEMPO: Record<Mood, [number, number]> = {
  wonder: [70, 82],
  adventure: [104, 120],
  dark: [62, 76],
}
export const ROLE_TEMPO: Record<Role, number> = { intro: -8, journey: 0, wonder: -8, peril: 2, triumph: 6 }

/** Four-bar chord loops. Each is a fantasy staple: modal colour (bVII, II), plagal and stepwise bass. */
type Loops = readonly (readonly string[])[]
type Family = 'major' | 'lydian' | 'dorian' | 'minor'

export const PROGRESSIONS: Record<Family, { statement: Loops; contrast: Loops }> = {
  major: {
    statement: [
      ['I', 'V', 'vi', 'IV'],
      ['I', 'iii', 'IV', 'V'],
      ['I', 'IV', 'I', 'V'],
      ['I', 'bVII', 'IV', 'I'],
      ['I', 'vi', 'IV', 'V'],
      ['I', 'V', 'IV', 'I'],
    ],
    contrast: [
      ['vi', 'IV', 'I', 'V'],
      ['IV', 'V', 'vi', 'IV'],
      ['vi', 'V', 'IV', 'V'],
      ['IV', 'I', 'IV', 'V'],
    ],
  },
  lydian: {
    statement: [
      ['I', 'II', 'I', 'V'],
      ['I', 'II', 'vi', 'IV'],
      ['I', 'V', 'II', 'I'],
    ],
    contrast: [
      ['vi', 'II', 'I', 'V'],
      ['IV', 'II', 'vi', 'V'],
    ],
  },
  minor: {
    statement: [
      ['i', 'bVI', 'bIII', 'bVII'],
      ['i', 'bVII', 'bVI', 'bVII'],
      ['i', 'iv', 'bVI', 'bVII'],
      ['i', 'bIII', 'iv', 'i'],
      ['i', 'bVI', 'iv', 'bVII'],
    ],
    contrast: [
      ['bVI', 'bVII', 'i', 'bVII'],
      ['iv', 'bVI', 'bVII', 'i'],
      ['bIII', 'bVII', 'iv', 'bVII'],
    ],
  },
  dorian: {
    statement: [
      ['i', 'IV', 'i', 'bVII'],
      ['i', 'bVII', 'IV', 'i'],
      ['i', 'IV', 'bVII', 'IV'],
    ],
    contrast: [
      ['bIII', 'bVII', 'IV', 'i'],
      ['IV', 'bVII', 'i', 'bVII'],
    ],
  },
}

/** How a section ends. `open` leans forward (the dominant, or bVII in a minor mode); `close` comes home. */
export const CADENCES: Record<Family, { open: Loops; close: Loops }> = {
  major: {
    open: [
      ['IV', 'V'],
      ['I', 'V'],
    ],
    close: [
      ['IV', 'I'],
      ['V', 'I'],
    ],
  },
  lydian: {
    open: [['II', 'V']],
    close: [
      ['II', 'I'],
      ['V', 'I'],
    ],
  },
  minor: {
    open: [
      ['iv', 'bVII'],
      ['bVI', 'bVII'],
    ],
    close: [
      ['bVII', 'i'],
      ['iv', 'i'],
    ],
  },
  dorian: {
    open: [['IV', 'bVII']],
    close: [
      ['bVII', 'i'],
      ['IV', 'i'],
    ],
  },
} as const

/** The kind of progression a mode uses. */
export const FAMILY: Record<
  'major' | 'lydian' | 'dorian' | 'aeolian',
  'major' | 'lydian' | 'dorian' | 'minor'
> = {
  major: 'major',
  lydian: 'lydian',
  dorian: 'dorian',
  aeolian: 'minor',
}

/** One bar of rhythm as note lengths in beats, always adding up to four. */
export const BAR_RHYTHMS = [
  [2, 1, 1],
  [1.5, 0.5, 1, 1],
  [1, 1, 2],
  [3, 1],
  [1, 1, 1, 1],
  [1, 0.5, 0.5, 2],
  [1.5, 0.5, 2],
  [2, 2],
] as const

/** The last bar of a phrase: a long note to land on. */
export const CADENCE_RHYTHMS = {
  open: [
    [2, 2],
    [3, 1],
    [2, 1, 1],
  ] as const,
  close: [[4], [2, 2]] as const,
}

/** The outline of a two-bar motif as a height from 0 to 1 over its length. */
export const CONTOURS: Record<string, (t: number) => number> = {
  arch: (t) => Math.sin(Math.PI * t),
  rise: (t) => t ** 0.8,
  call: (t) => (t < 0.25 ? 0.4 + 2.4 * t : 1 - (t - 0.25) * 1.15),
  wave: (t) => 0.5 + 0.5 * Math.sin(2 * Math.PI * t - Math.PI / 2 + 0.6),
  swell: (t) => Math.min(1, 0.2 + 1.3 * t) * (1 - 0.35 * t),
}

/** The instruments for each kind of reel. The theme and its double carry the tune; the rest accompany. */
export const PALETTE: Record<
  Role,
  { theme: string; double?: string; pad: string; bass?: string; extras: string[] }
> = {
  intro: { theme: 'flute-vsco', pad: 'string-orchestra', bass: 'cellos', extras: ['harp', 'sparkle'] },
  journey: {
    theme: 'violins',
    double: 'oboe',
    pad: 'string-orchestra',
    bass: 'cellos',
    extras: ['harp', 'horns', 'timpani'],
  },
  wonder: {
    theme: 'celesta',
    double: 'glockenspiel',
    pad: 'choir',
    bass: 'cellos',
    extras: ['harp', 'strings'],
  },
  peril: {
    theme: 'cellos',
    double: 'horn-vsco',
    pad: 'string-orchestra',
    bass: 'basses',
    extras: ['ostinato', 'brass', 'timpani'],
  },
  triumph: {
    theme: 'violins',
    double: 'trumpet-vsco',
    pad: 'choir',
    bass: 'basses',
    extras: ['harp', 'horns', 'strings', 'timpani'],
  },
}

export const WORDS = {
  adjectives: [
    'Silver',
    'Hollow',
    'Last',
    'Wandering',
    'Glass',
    'Northern',
    'Forgotten',
    'Emerald',
    'Ashen',
    'Winter',
  ],
  nouns: ['Road', 'Crown', 'Lantern', 'Tide', 'Oath', 'Library', 'Ember', 'Gate', 'Compass', 'Kingdom'],
  places: ['Mountains', 'Marsh', 'Forest', 'Citadel', 'Sea', 'Vale'],
}

/** A line for the title card of each kind of reel, three to choose from. */
export const SCENES: Record<Role, string[]> = {
  intro: [
    'Mist on a still lake; far off, a single light.',
    'A map unrolls across a table, and a candle flickers over the coast.',
    'Dawn on a quiet village. Nothing has happened yet.',
  ],
  journey: [
    'The company sets out along an old road, the hills opening ahead.',
    'A long ride across open grass, banners snapping in the wind.',
    'Boots, rope and a heavy pack: the road goes on and on.',
  ],
  wonder: [
    'The trees part, and a valley of lights lies below.',
    'A door in the mountain opens onto a hall of stars.',
    'Something enormous and gentle moves across the sky.',
  ],
  peril: [
    'The torches gutter. Something is following the path.',
    'A narrow bridge, a dark gorge, and a sound from below.',
    'The gates close behind them, and the stone begins to hum.',
  ],
  triumph: [
    'The sun breaks over the walls and the horns begin.',
    'The last door opens, and everything they carried is worth it.',
    'The banners rise. The road, at last, leads home.',
  ],
}

export const REEL_TITLES: Record<Role, string[]> = {
  intro: ['First Light', 'The Map Room', 'Before the Road'],
  journey: ['The Long Ride', 'Over the Hills', 'The Company'],
  wonder: ['The Hidden Valley', 'The Star Hall', 'Something in the Sky'],
  peril: ['The Narrow Bridge', 'Under the Mountain', 'The Dark Gate'],
  triumph: ['The Return', 'The Rising Sun', 'Home at Last'],
}
