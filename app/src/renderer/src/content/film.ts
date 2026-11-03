/**
 * The film the player scores (docs/04 §5): one reel for each Act, built from the passes of that Act's Cue, plus a
 * bonus reel for claiming every key. The film is fiction told in title cards, so it needs no pictures.
 */
export interface Reel {
  /** `1` to `5` for the Acts, `M` for the Modulation reel. */
  id: string
  /** The Cue whose passes are this reel's own playing; the Modulation reel has none. */
  cue?: string
  title: string
  /** One line of what is on screen. */
  scene: string
  mood: string
  key: string
  /** One chord a bar: what the extra layers are written from. */
  numerals: string[]
  tempo: number
}

export const FILM_TITLE = 'The Long Way Home'

export const REELS: Reel[] = [
  {
    id: '1',
    cue: '1.C',
    title: 'Title Card',
    scene: 'Black, then a single light. The title rises out of the dark.',
    mood: 'Wonder',
    key: 'C',
    numerals: ['I', 'IV', 'V', 'I'],
    tempo: 72,
  },
  {
    id: '2',
    cue: '2.C',
    title: 'The Long Road Home',
    scene: 'A figure walks a road at dusk, the town small on the horizon.',
    mood: 'Warmth',
    key: 'D',
    numerals: ['I', 'vi', 'IV', 'V'],
    tempo: 72,
  },
  {
    id: '3',
    cue: '3.C',
    title: 'The Letter',
    scene: 'A kitchen table, a lamp, a letter that has been read many times.',
    mood: 'Longing',
    key: 'F',
    numerals: ['I', 'vi', 'IV', 'I'],
    tempo: 66,
  },
  {
    id: '4',
    cue: '4.C',
    title: 'Dawn over the Ridge',
    scene: 'The sun climbs a mountain ridge and the valley fills with gold.',
    mood: 'Awe',
    key: 'D',
    numerals: ['I', 'II', 'I', 'II'],
    tempo: 70,
  },
  {
    id: '5',
    cue: '5.C',
    title: 'Main Titles',
    scene: 'Everything the film has been, at once: the road, the letter, the ridge.',
    mood: 'Triumph',
    key: 'Dm',
    numerals: ['i', '♭VI', '♭III', '♭VII'],
    tempo: 84,
  },
  {
    id: 'M',
    title: 'Modulation',
    scene: 'The camera pulls back from the town and keeps rising: every key, one after another.',
    mood: 'Wonder',
    key: 'C',
    numerals: ['I', 'G:I', 'D:I', 'A:I', 'E:I', 'B:I', 'F#:I', 'Db:I', 'Ab:I', 'Eb:I', 'Bb:I', 'F:I'],
    tempo: 76,
  },
]

export const reelById = (id: string): Reel | undefined => REELS.find((r) => r.id === id)
