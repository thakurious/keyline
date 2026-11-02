/**
 * The melody library (docs/03 §6): public-domain tunes from the Play System vault (V4 06), as degree shapes written
 * out with their rhythms and a chord for each bar, so every one can be played in every key. The vault keeps the
 * rhythms only in its staff images, so, as in Act III, they are written out here from the tunes themselves.
 *
 * A tune has to fit 25 keys in all twelve keys, so it can span at most 13 semitones: Auld Lang Syne (a fifth below
 * the tonic to a sixth above) and the last line of Frère Jacques are wider and are left out.
 */
export interface Tune {
  id: string
  title: string
  /** Who and when, public domain. */
  source: string
  mode: 'major' | 'minor'
  beatsPerBar: number
  /** Scale-degree tokens, in the melody grammar (engine/generators/melody.ts). */
  tokens: string
  /** One numeral per bar. A pick-up is written as a bar of rest ending in the pick-up, so the bars line up. */
  chords: string[]
  /** What there is to learn from it, in teacher voice. */
  teaches: string
}

const TWINKLE_A = '1/q 1/q 5/q 5/q | 6/q 6/q 5/h | 4/q 4/q 3/q 3/q | 2/q 2/q 1/h'
const TWINKLE_B = '5/q 5/q 4/q 4/q | 3/q 3/q 2/h | 5/q 5/q 4/q 4/q | 3/q 3/q 2/h'

export const TUNES: Tune[] = [
  {
    id: 'ode-to-joy',
    title: 'Ode to Joy',
    source: 'Beethoven, Symphony No. 9 (1824)',
    mode: 'major',
    beatsPerBar: 4,
    tokens:
      '3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q | 1/q 1/q 2/q 3/q | 3/q. 2/e 2/h | 3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q | 1/q 1/q 2/q 3/q | 2/q. 1/e 1/h',
    chords: ['I', 'I', 'I', 'V7', 'I', 'I', 'I', 'I'],
    teaches:
      'It is almost all stepwise, with no leap larger than a third, so every note is where the ear expects it. The first phrase ends on 2, away from home, and the second ends on 1: a question and its answer.',
  },
  {
    id: 'twinkle',
    title: 'Ah! vous dirai-je, maman',
    source: 'French folk song, c. 1761 (Twinkle, Twinkle, Little Star)',
    mode: 'major',
    beatsPerBar: 4,
    tokens: `${TWINKLE_A} | ${TWINKLE_B} | ${TWINKLE_A}`,
    chords: ['I', 'IV', 'I', 'V', 'I', 'V', 'I', 'V', 'I', 'IV', 'I', 'I'],
    teaches:
      'The notes on the strong beats are the notes of the chord under them. You hear the harmony in the tune before you hear the chords, and that is why it is such a good first tune to put chords under.',
  },
  {
    id: 'frere-jacques',
    title: 'Frère Jacques',
    source: 'French round, 18th century',
    mode: 'major',
    beatsPerBar: 4,
    tokens:
      '1/q 2/q 3/q 1/q | 1/q 2/q 3/q 1/q | 3/q 4/q 5/h | 3/q 4/q 5/h | 5/e 6/e 5/e 4/e 3/q 1/q | 5/e 6/e 5/e 4/e 3/q 1/q',
    chords: ['I', 'I', 'I', 'I', 'I', 'I'],
    teaches:
      'The whole tune sits over a single chord. The chord notes 1, 3 and 5 are the landmarks, and the notes between are walking from one to the next, which is why it can be sung as a round without clashing.',
  },
  {
    id: 'amazing-grace',
    title: 'Amazing Grace',
    source: 'Traditional, John Newton’s words, 1779',
    mode: 'major',
    beatsPerBar: 3,
    tokens: 'r/h 5_/q | 1/h 3/e 1/e | 3/h 2/q | 1/h 6_/q | 5_/h 5_/q | 1/h 3/e 1/e | 3/h 2/q | 5/h. | 1/h.',
    chords: ['I', 'I', 'I', 'IV', 'I', 'I', 'I', 'V7', 'I'],
    teaches:
      'A major pentatonic tune in three beats to a bar: there is no 4 and no 7 anywhere in it. It starts on a pick-up below the tonic and climbs, so the opening leap up to 1 is the shape you have to carry between keys.',
  },
  {
    id: 'silent-night',
    title: 'Silent Night',
    source: 'Franz Gruber, 1818',
    mode: 'major',
    beatsPerBar: 3,
    tokens:
      '5/q. 6/e 5/q | 3/h. | 5/q. 6/e 5/q | 3/h. | 2^/h 2^/q | 7/h. | 1^/h 1^/q | 5/h. | 6/h 6/q | 1^/q. 7/e 6/q | 5/q. 6/e 5/q | 3/h.',
    chords: ['I', 'I', 'I', 'I', 'V', 'V', 'I', 'I', 'IV', 'I', 'I', 'I'],
    teaches:
      'A lullaby shape: a long-short-long figure that rocks, then a held note, over and over. The tune opens on 5, climbs only as far as the 2 above the tonic, and comes back down to 3. It is the widest tune in the library, so you will need to move your hand.',
  },
]
