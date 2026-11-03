import type { Snapshot } from '@shared/progress'

/**
 * An expressive mode (docs/04 §4.3): once the player has passed the quest for a group of instruments, the mod wheel
 * adds vibrato to them. Each quest is an existing Create mission, so it is real music to write, not a quiz.
 */
export interface ExpressiveGroup {
  id: string
  label: string
  /** The mission that earns it. */
  mission: string
  /** What the quest asks, in a line, for the Orchestra page. */
  task: string
  instruments: string[]
}

export const EXPRESSIVE: ExpressiveGroup[] = [
  {
    id: 'strings',
    label: 'Strings',
    mission: '3.5',
    task: 'Answer a phrase with a phrase of your own',
    instruments: [
      'violins',
      'violas',
      'cellos',
      'basses',
      'string-orchestra',
      'solo-violin',
      'violin',
      'cello',
      'strings',
    ],
  },
  {
    id: 'winds',
    label: 'Woodwinds',
    mission: '3.8',
    task: 'Play a theme over the chords',
    instruments: [
      'flute-vsco',
      'oboe',
      'clarinet-vsco',
      'bassoon',
      'piccolo',
      'flute',
      'clarinet',
      'tenor-sax',
      'tenor-sax-straight',
    ],
  },
  {
    id: 'brass',
    label: 'Brass',
    mission: '5.9',
    task: 'Build a cue in passes',
    instruments: ['horn-vsco', 'trumpet-vsco', 'trombone', 'tuba', 'french-horn', 'trumpet'],
  },
]

export const expressiveGroup = (instrumentId: string): ExpressiveGroup | undefined =>
  EXPRESSIVE.find((g) => g.instruments.includes(instrumentId))

/** True when the instrument has an expressive mode and the player has earned it. */
export function isExpressive(instrumentId: string, snapshot: Snapshot): boolean {
  const group = expressiveGroup(instrumentId)
  return Boolean(group && (snapshot.missions[group.mission]?.stars ?? 0) > 0)
}
