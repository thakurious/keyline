/** An instrument played in different ways: each way is its own set of samples, shown as one choice (docs/04 §4.2). */
export interface ArticulationGroup {
  id: string
  label: string
  options: { id: string; name: string }[]
}

export const ARTICULATIONS: ArticulationGroup[] = [
  {
    id: 'strings',
    label: 'Strings',
    options: [
      { id: 'string-orchestra', name: 'Sustained' },
      { id: 'strings-pizz', name: 'Pizzicato' },
      { id: 'strings-trem', name: 'Tremolo' },
      { id: 'strings-spic', name: 'Spiccato' },
    ],
  },
  {
    id: 'flute',
    label: 'Flute',
    options: [
      { id: 'flute-vsco', name: 'Sustained' },
      { id: 'flute-stac', name: 'Staccato' },
    ],
  },
  {
    id: 'oboe',
    label: 'Oboe',
    options: [
      { id: 'oboe', name: 'Sustained' },
      { id: 'oboe-stac', name: 'Staccato' },
    ],
  },
  {
    id: 'clarinet',
    label: 'Clarinet',
    options: [
      { id: 'clarinet-vsco', name: 'Sustained' },
      { id: 'clarinet-stac', name: 'Staccato' },
    ],
  },
  {
    id: 'horn',
    label: 'Horn',
    options: [
      { id: 'horn-vsco', name: 'Open' },
      { id: 'horn-muted', name: 'Muted' },
    ],
  },
  {
    id: 'trumpet',
    label: 'Trumpet',
    options: [
      { id: 'trumpet-vsco', name: 'Open' },
      { id: 'trumpet-muted', name: 'Muted' },
      { id: 'trumpet-harmon', name: 'Harmon mute' },
    ],
  },
  {
    id: 'tenor-sax',
    label: 'Tenor saxophone',
    options: [
      { id: 'tenor-sax', name: 'Sustained' },
      { id: 'tenor-sax-straight', name: 'Straight tone' },
      { id: 'tenor-sax-stac', name: 'Staccato' },
    ],
  },
  {
    id: 'vibraphone',
    label: 'Vibraphone',
    options: [
      { id: 'vibraphone', name: 'Soft mallets' },
      { id: 'vibraphone-hard', name: 'Hard mallets' },
      { id: 'vibraphone-bowed', name: 'Bowed' },
    ],
  },
]

/** The group an instrument belongs to, if it can be played more than one way. */
export function articulationsFor(instrumentId: string): ArticulationGroup | undefined {
  return ARTICULATIONS.find((g) => g.options.some((o) => o.id === instrumentId))
}
