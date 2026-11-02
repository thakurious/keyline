import { chordAt } from './pitch'
import type { Act } from './types'

/**
 * Style paths (docs/03 §5): four genres, five missions and a Cue each, all opening after Cue IV. They teach the
 * harmonic vocabulary of a genre with the generators the Acts already use, and borrow some side-quest concepts.
 */

const OPENS: { mission: string } = { mission: '4.C' }

const DT = {
  power: 'dt.v1-04.11.06',
  pedal: 'dt.v1-05.08',
  modalInterchange: 'dt.v1-05.11',
  lydian: 'dt.v1-03.23.01',
  modes: 'dt.v1-03.11',
  wholeTone: 'dt.v1-03.13',
  augmented: 'dt.v1-04.11.04',
  tritone: 'dt.v1-02.11.07',
  dim7: 'dt.v1-04.11.11',
  phrygian: 'dt.v1-03.23.06',
  chromatic: 'dt.v1-03.15',
  suspended: 'dt.v1-04.11.05',
  secondary: 'dt.v1-05.10',
  picardy: 'dt.v1-05.15',
  mediants: 'dt.v1-05.11.1',
  clusters: 'dt.v1-04.08.1',
  mMaj7: 'dt.v1-04.11.12',
}

/** A trailer ostinato: the lower note climbs a step each bar while the fifth above stays put. */
const cell = (d: number) => `${d}/e ${d}/e 5/e ${d}/e ${d}/e ${d}/e 5/e ${d}/e`
const RISE = [1, 2, 3, 4].map(cell).join(' | ')

/** The six notes of a whole-tone scale, up and back, from any tonic. */
const WHOLE_TONE = '1/e 2/e 3/e #4/e #5/e b7/e 1^/q | b7/e #5/e #4/e 3/e 2/q 1/q'

export const EPIC_PATH: Act = {
  id: 101,
  path: 'E',
  title: 'Epic / Trailer',
  framing:
    'The sound of the trailer and the battle scene: open fifths, minor keys driven upward, ostinatos that never stop and the low brass hit that lands the title card.',
  missions: [
    {
      id: 'E.1',
      act: 101,
      kind: 'learn',
      title: 'Open fifths and power',
      minutes: 12,
      concepts: ['chord.power', 'progression.i5-♭VI5-♭VII5-i5'],
      home: 'Dm',
      apply: ['Am', 'Em'],
      unlock: OPENS,
      theory: [DT.power],
      intro: [
        'You met open fifths in Act V: root and fifth, no third. Without the third a chord is neither major nor minor, so it carries weight without telling the listener how to feel. That is why epic music leans on them so heavily: they sound huge, and they leave the emotion to the theme on top.',
        'In this mission you play the epic minor progression entirely in open fifths: i, ♭VI, ♭VII and back to i. Written out in full the ♭VI and ♭VII would be major chords, but as bare fifths everything sounds equally dark and equally strong.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['D', 'A', 'E'], qualities: ['power'], count: 6 },
          instruction:
            'Open fifths on D, A and E: D and A, A and E, E and B. Thumb and third or fourth finger. Strike each one firmly and hold it; there is no third to listen for, only weight.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i5', '♭VI5', '♭VII5', 'i5'], repeat: 2 },
          instruction:
            'D5, B♭5, C5, D5: the epic progression with every third taken out. Your hand keeps the same shape the whole way and simply moves. That one shape, sliding, is half the trailers you have ever heard.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i5', '♭VI5', '♭VII5', 'i5'], repeat: 2 },
          instruction:
            'The same in A minor: A5, F5, G5, A5. All white keys. Notice that the F and G fifths sit right next to each other; the step between them is the push before home.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i5', '♭VI5', '♭VII5', 'i5'], repeat: 2 },
          instruction:
            'And in E minor: E5, C5, D5, E5. Same shape again, same climb at the end. Play it heavier each time round.',
        },
      ],
    },
    {
      id: 'E.2',
      act: 101,
      kind: 'drill',
      title: '♭VI–♭VII–i drives',
      minutes: 15,
      concepts: ['progression.♭VI-♭VII-i', 'create.improvise'],
      home: 'Am',
      apply: ['Dm', 'Em', 'Cm'],
      check: [2, 3],
      intro: [
        'Three chords drive more trailers than any others: ♭VI, ♭VII, i. In A minor that is F, G, A minor. The bass climbs by step, two major chords build up hope, and then the minor tonic lands with all the weight of the story.',
        'It works in every minor key with the same shape: the ♭VI is a major chord on the sixth note of the minor scale, the ♭VII is a whole step above it, and the tonic is a whole step above that. Learn the climb in four keys, then improvise a line over it.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['♭VI', '♭VII', 'i'], repeat: 2 },
          instruction:
            'F, G, A minor, twice through, voice-led. Two of your fingers barely move. Lean into the G; it is the moment just before the drop.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['♭VI', '♭VII', 'i'], repeat: 2 },
          instruction:
            'In D minor: B♭, C, D minor. Find B♭ first, the sixth note of D minor, and the rest follows a step at a time.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['♭VI', '♭VII', 'i'], repeat: 2 },
          instruction: 'In E minor: C, D, E minor. Back on white keys, apart from the F♯ in the D chord.',
        },
        {
          spec: { kind: 'progression', key: 'Cm', numerals: ['♭VI', '♭VII', 'i'], repeat: 2 },
          instruction:
            'In C minor: A♭, B♭, C minor. Three flats in the key, and every chord uses at least one of them. Trust the shape: up a step, up a step, land.',
        },
        {
          spec: {
            kind: 'create',
            key: 'Am',
            brief: 'improvise',
            scale: 'minorPentatonic',
            numerals: ['♭VI', '♭VII', 'i', 'i'],
            repeat: 2,
            tempo: 80,
          },
          mode: 'tempo',
          tempo: 80,
          instruction:
            'Your turn. F, G and two bars of A minor loop twice. Play anything from A minor pentatonic over it: A, C, D, E and G. Try a long note on each chord change, and let the A minor bars breathe.',
        },
      ],
    },
    {
      id: 'E.3',
      act: 101,
      kind: 'learn',
      title: 'Building an ostinato rise',
      minutes: 14,
      concepts: ['melody.degrees'],
      home: 'Dm',
      apply: ['Am', 'Gm'],
      check: [3, 4],
      allowTempo: true,
      intro: [
        'An ostinato is a short pattern repeated over and over, usually in the strings. Trailer music makes it rise: the pattern stays the same but climbs a step every bar, so the tension keeps building even though nothing new is happening.',
        'The version here keeps one note fixed, the fifth of the key, and walks the note under it upward: the tonic, then the second, the third and the fourth. The fixed note anchors the ear while the climbing one pulls it upward. Keep the eighth notes perfectly even; an ostinato is a machine.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'The cell',
            tokens: `${cell(1)} | ${cell(1)}`,
            chords: ['i'],
          },
          instruction:
            'The cell, in D minor: D, D, A, D, D, D, A, D. Thumb on D, fourth or fifth finger on A. Two bars of it, every note the same length.',
        },
        {
          spec: { kind: 'melody', key: 'Dm', title: 'The rise', tokens: RISE, chords: ['i'] },
          instruction:
            'Now let it climb. Each bar the lower note moves up a step, D, E, F, G, and the A above stays where it is. By the last bar the two notes are close together and the music feels pressed.',
        },
        {
          spec: { kind: 'melody', key: 'Am', title: 'The rise', tokens: RISE, chords: ['i'] },
          instruction:
            'In A minor: A, B, C, D climbing under a fixed E. All white keys, so you can listen rather than look.',
        },
        {
          spec: { kind: 'melody', key: 'Gm', title: 'The rise', tokens: RISE, chords: ['i'] },
          instruction:
            'In G minor: G, A, B♭, C climbing under a fixed D. The B♭ is the one black key; it comes in the third bar.',
        },
        {
          spec: { kind: 'melody', key: 'Dm', title: 'The rise, in time', tokens: RISE, chords: ['i'] },
          mode: 'tempo',
          tempo: 88,
          instruction:
            'The D minor rise at 88 BPM, after the count-in. Keep going through any wrong note: an orchestra would never stop for one.',
        },
      ],
    },
    {
      id: 'E.4',
      act: 101,
      kind: 'learn',
      title: 'Pedal-point climbs',
      minutes: 12,
      concepts: ['progression.i-♭VI/1-♭VII/1-i'],
      home: 'Dm',
      apply: ['Am', 'Gm', 'Em'],
      theory: [DT.pedal],
      intro: [
        'In Act IV you held the tonic in the bass while major chords moved above it. Epic music does the same in minor: the bass stays on the tonic while ♭VI and ♭VII climb over it. The bass says we are not going anywhere; the chords above say something is coming.',
        'Each chord is written with a slash: ♭VI/1 means the ♭VI chord with the first note of the key underneath. In D minor that is B♭ over D, then C over D, before D minor itself. Keep your lowest finger on the tonic the whole time.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i', '♭VI/1', '♭VII/1', 'i'], repeat: 2 },
          instruction:
            'D minor, B♭ over D, C over D, D minor. The D in the bass never moves. Listen to how the C over D rubs: that is the tension the climb needs.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', '♭VI/1', '♭VII/1', 'i'], repeat: 2 },
          instruction: 'In A minor: A minor, F over A, G over A, A minor. The A stays down throughout.',
        },
        {
          spec: { kind: 'progression', key: 'Gm', numerals: ['i', '♭VI/1', '♭VII/1', 'i'], repeat: 2 },
          instruction:
            'In G minor: G minor, E♭ over G, F over G, G minor. Two flats now, B♭ and E♭; the pedal G holds it all together.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', '♭VI/1', '♭VII/1', 'i'], repeat: 2 },
          instruction:
            'In E minor: E minor, C over E, D over E, E minor. Play the last time round louder, as if the climb were finally arriving.',
        },
      ],
    },
    {
      id: 'E.5',
      act: 101,
      kind: 'drill',
      title: 'The braam and the low brass hit',
      minutes: 12,
      concepts: ['touch.velocity', 'rhythm.pulse', 'progression.i5-♭VII5-♭VI5-♭VII5'],
      home: 'Dm',
      apply: ['Em'],
      intro: [
        'The braam is the huge, blaring low brass chord made famous by trailers in the 2010s: one chord, very loud, held. Its smaller cousin is the low brass hit, a short heavy stab that marks a cut or a title. Both depend on two things your hands control: how hard you strike, and exactly how long you hold.',
        'So this mission drills touch and time first, then puts them on the epic progression in open fifths, falling this time: i, ♭VII, ♭VI, ♭VII. Strike every chord as if it were the last one in the trailer.',
      ],
      items: [
        {
          spec: { kind: 'velocity', note: 'D', bands: ['soft', 'loud'], count: 8 },
          instruction:
            'Soft and loud on D, as Keyline asks. A braam only sounds huge next to something quiet; the soft notes matter as much as the loud ones.',
        },
        {
          spec: { kind: 'rhythm', note: 'D', pattern: [4, 2, 2], repeat: 2, tempo: 72 },
          instruction:
            'One long hit held for four beats, then two shorter ones of two beats. Let go exactly on time: a brass hit that hangs over into the silence loses its punch.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i5', '♭VII5', '♭VI5', '♭VII5'], repeat: 2 },
          instruction:
            'D5, C5, B♭5, C5: the hits falling and turning back. Play each one strongly and hold it its full length.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i5', '♭VII5', '♭VI5', '♭VII5'], repeat: 2 },
          instruction: 'In E minor: E5, D5, C5, D5. Same shape, same weight, all white keys.',
        },
      ],
    },
    {
      id: 'E.C',
      act: 101,
      kind: 'cue',
      title: 'The Last Stand',
      minutes: 20,
      concepts: ['melody.degrees'],
      home: 'Dm',
      tempo: 76,
      intro: [
        'The defenders have been pushed back to the last wall. Dawn is coming up behind the enemy lines, and someone steps forward to give the speech. The music has to hold fear and courage at the same time.',
        'You will build it in four passes over D minor, B♭, C and D minor: the low hits, a string ostinato, a rising line in the violins, and the horn theme. Each pass plays over the ones before, and at the end you play the theme once more at 76 BPM over everything.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i5', '♭VI5', '♭VII5', 'i5'] },
          instruction:
            'Pass 1, the hits: D5, B♭5, C5, D5, one per bar. Strike each one heavily and hold it the full bar. Everything else will be built on these.',
          pass: { name: 'Hits', instrument: 'Low brass and timpani' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Pass 2 · Ostinato',
            tokens: [1, 1, 1, 1].map(cell).join(' | '),
          },
          instruction:
            'Pass 2, the ostinato: the D minor cell from E.3, four bars of it without climbing. It stays on D while the chords change underneath, so over the C bar it rubs. That rub is the tension.',
          pass: { name: 'Ostinato', instrument: 'Strings · short, driving' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Pass 3 · Rise',
            tokens: '3/h 4/h | 5/h 6/h | 7/h 1^/h | 2^/h 3^/h',
          },
          instruction:
            'Pass 3, the rise: F, G, A, B♭, C, D, E, F, two notes a bar, climbing a whole octave across the cue. Smooth and joined, like a long breath in.',
          pass: { name: 'Rise', instrument: 'Violins · high, swelling' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Pass 4 · Theme',
            tokens: '1/q 5/q 5/h | 6/h. 5/q | 4/h 7/h | 1^/w',
          },
          instruction:
            'Pass 4, the theme: D, A, A, then up to B♭ and back to A, G and C, and up to the high D. Broad and proud. The leap to the top D is the hero stepping forward.',
          pass: { name: 'Theme', instrument: 'French horns · broad' },
        },
      ],
    },
  ],
}

export const WONDER_PATH: Act = {
  id: 102,
  path: 'W',
  title: 'Wonder / Fantasy',
  framing:
    'The sound of other worlds: Lydian brightness, chords a third apart that shift the light, spread add9 pads, harp and celesta, and the floating whole-tone scale.',
  missions: [
    {
      id: 'W.1',
      act: 102,
      kind: 'learn',
      title: 'Lydian in depth',
      minutes: 14,
      concepts: ['scale.lydian', 'progression.I-II-vii-I'],
      home: 'D',
      apply: ['Bb', 'A'],
      unlock: OPENS,
      theory: [DT.lydian, DT.modes],
      intro: [
        'In Act IV you met Lydian: the major scale with its fourth note raised. That raised fourth gives Lydian a major chord on the second note, and I–II is the floating sound of countless fantasy scores.',
        'Now take it further, into new keys and with one more chord: vii, a minor chord on the seventh note. I, II, vii, I in D is D, E, C♯ minor, D. All three of the chords away from home contain the raised fourth or lean on it, so the music never quite touches the ground.',
      ],
      items: [
        {
          spec: { kind: 'scale', key: 'D', scale: 'lydian' },
          instruction:
            'D Lydian: D, E, F♯, G♯, A, B, C♯, D. It is D major with G♯ instead of G. Listen for the G♯; it should sound bright, almost too bright.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I', 'II', 'vii', 'I'], repeat: 2 },
          instruction:
            'D, E, C♯ minor, D. The E chord carries the G♯, and C♯ minor keeps it. Play it slowly and let each chord ring before you move.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'A Lydian tune',
            tokens: '1/q 3/q #4/q 5/q | 6/h #4/h | 5/q 3/q 2/q 1/q | 2/w',
            chords: ['I', 'II'],
          },
          instruction:
            'A short tune over D and E. The G♯ appears in the first two bars, and the tune ends on E rather than D, so it hangs in the air instead of finishing.',
        },
        {
          spec: { kind: 'scale', key: 'Bb', scale: 'lydian' },
          instruction: 'B♭ Lydian: B♭, C, D, E, F, G, A, B♭. B♭ major with E instead of E♭: one flat fewer.',
        },
        {
          spec: { kind: 'progression', key: 'Bb', numerals: ['I', 'II', 'vii', 'I'], repeat: 2 },
          instruction: 'B♭, C, A minor, B♭. The C chord has the E natural; A minor keeps it.',
        },
        {
          spec: { kind: 'progression', key: 'A', numerals: ['I', 'II', 'vii', 'I'], repeat: 2 },
          instruction: 'In A: A, B, G♯ minor, A. Three sharps in A major, and Lydian adds D♯ as a fourth.',
        },
      ],
    },
    {
      id: 'W.2',
      act: 102,
      kind: 'learn',
      title: 'Chromatic mediants',
      minutes: 14,
      concepts: ['progression.I-♭VI-I', 'progression.I-III-I'],
      home: 'C',
      apply: ['G', 'D'],
      theory: [DT.mediants, DT.modalInterchange],
      intro: [
        'A chromatic mediant is a major chord whose root is a third away, up or down, and which shares only one note with the chord you started from. From C major, A♭ major and E major are both chromatic mediants: neither belongs to the key, yet the move sounds smooth because one note stays put.',
        'Fantasy composers use them for the moment the light changes: the doors open, the creature turns out to be friendly, the city appears through the clouds. Going down to ♭VI feels warm and magical; going up to III feels bright and astonished.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', '♭VI', 'I'], repeat: 2 },
          instruction:
            'C to A♭ and back. The C stays down in both chords; the E and G each drop a half step to E♭ and A♭. Hold the A♭ chord a moment longer than feels necessary.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'III', 'I'], repeat: 2 },
          instruction:
            'C to E major and back. This time the E is the note that stays; C moves down to B, and G up to G♯. The G♯ is the surprise.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', '♭VI', 'I'], repeat: 2 },
          instruction: 'In G: G to E♭ and back. G stays, B and D drop to B♭ and E♭.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'III', 'I'], repeat: 2 },
          instruction: 'In G: G to B major and back. B stays, G drops to F♯, D rises to D♯.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I', 'III', '♭VI', 'I'], repeat: 2 },
          instruction:
            'D, F♯, B♭, D: three major chords a major third apart, and the fourth step lands you home. Each move keeps one note. This chain is pure fantasy; play it like a slow reveal.',
        },
      ],
    },
    {
      id: 'W.3',
      act: 102,
      kind: 'drill',
      title: 'Spread add9 pads',
      minutes: 13,
      concepts: ['chord.add9', 'progression.Iadd9-IIadd9-Iadd9-IIadd9'],
      home: 'F',
      apply: ['D'],
      intro: [
        'You know the add9 chord from Act IV: a triad with the note a step above the root added. Fantasy pads spread it out. Put the root and fifth low, and the ninth and third an octave higher. The gap in the middle is what makes the chord sound like open sky instead of a cluster.',
        'Practise the spread shape on single chords first, then move it: the Lydian lift in add9 chords, and a chromatic mediant in add9. Keep everything legato; a pad never has gaps.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['add9'], voicing: 'open', count: 3 },
          instruction:
            'C add9, spread: C and G low with your left side of the hand, then D and E an octave up. On a small keyboard Keyline keeps it in range; the shape is what matters.',
        },
        {
          spec: { kind: 'chords', roots: ['F', 'G'], qualities: ['add9'], voicing: 'open', count: 4 },
          instruction: 'F add9 and G add9, spread. F and C low, G and A above; G and D low, A and B above.',
        },
        {
          spec: { kind: 'chords', roots: ['D', 'Bb'], qualities: ['add9'], voicing: 'open', count: 4 },
          instruction: 'D add9 and B♭ add9. D and A low, E and F♯ above; B♭ and F low, C and D above.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['Iadd9', 'IIadd9', 'Iadd9', 'IIadd9'] },
          instruction:
            'The Lydian lift with added ninths: F add9 to G add9 and back. The B in the G chord is the Lydian note. Slow, joined, every chord held until the next one sounds.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['Iadd9', '♭VIadd9', 'Iadd9'], repeat: 2 },
          instruction:
            'D add9 to B♭ add9 and back: a chromatic mediant as a pad. The D is in both chords; listen to how it changes colour underneath you.',
        },
      ],
    },
    {
      id: 'W.4',
      act: 102,
      kind: 'learn',
      title: 'Harp and celesta arpeggios',
      minutes: 13,
      concepts: ['melody.degrees'],
      home: 'F',
      apply: ['C', 'G'],
      allowTempo: true,
      intro: [
        'Harps and celestas add the sparkle on top of a wonder cue. Neither plays chords as blocks; they play them one note at a time, sweeping up and back down, so the harmony shimmers instead of sitting still.',
        'The harp sweep here climbs root, fifth, ninth, third and fifth again, then turns back down: the spread add9 chord from W.3, played as a ripple. The celesta figure stays high and close, like a music box. Use a light touch and keep the notes perfectly even.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'Harp sweep',
            tokens: '1/e 5/e 2^/e 3^/e 5^/e 3^/e 2^/e 5/e | 1/e 5/e 2^/e 3^/e 5^/e 3^/e 2^/e 5/e',
            chords: ['I'],
          },
          instruction:
            'C, G, D, E, G and back down: C add9 as a ripple, twice. Your hand opens out on the way up; let your thumb pass under rather than jumping.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'F',
            title: 'Harp sweep, Lydian',
            tokens: '1/e 5/e 2^/e 3^/e 5^/e 3^/e 2^/e 5/e | 2/e 6/e 3^/e #4^/e 3^/e #4^/e 3^/e 6/e',
            chords: ['I', 'II'],
          },
          instruction:
            'Over F, then over G. The second bar starts a step higher and ripples around its top note, B natural: the Lydian note, catching the light.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'G',
            title: 'Celesta figure',
            tokens: '5/e 1^/e 3^/e 1^/e 5/e 1^/e 3^/e 1^/e | 6/e 1^/e 4^/e 1^/e 6/e 1^/e 4^/e 1^/e',
            chords: ['I', 'IV'],
          },
          instruction:
            'A music-box figure: D, G, B, G over G major, then E, G, C, G over C. The G in the middle never moves; only the notes around it do.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'F',
            title: 'Harp sweep, in time',
            tokens: '1/e 5/e 2^/e 3^/e 5^/e 3^/e 2^/e 5/e | 2/e 6/e 3^/e #4^/e 3^/e #4^/e 3^/e 6/e',
            chords: ['I', 'II'],
          },
          mode: 'tempo',
          tempo: 66,
          instruction:
            'The Lydian sweep at 66 BPM. Evenness matters more than speed: a harp that rushes sounds nervous, not magical.',
        },
      ],
    },
    {
      id: 'W.5',
      act: 102,
      kind: 'drill',
      title: 'Whole-tone shimmer',
      minutes: 12,
      concepts: ['triad.aug', 'melody.degrees'],
      home: 'C',
      apply: ['F'],
      theory: [DT.wholeTone, DT.augmented],
      intro: [
        'The whole-tone scale has six notes, each a whole step from the next: C, D, E, F♯, G♯, B♭. With no half steps there is no pull towards any note, so nothing sounds like home. It is the sound of dreams, spells and things that are not quite real.',
        'Its chord is the augmented triad: two major thirds stacked, C, E and G♯. Because the thirds are all the same size, C augmented, E augmented and A♭ augmented are the same three notes. Like the scale, it floats and refuses to settle.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['aug'], count: 3 },
          instruction:
            'C augmented: C, E and G♯. A major chord with its top note pushed up a half step. Hold it and hear it hang.',
        },
        {
          spec: { kind: 'chords', roots: ['C', 'E', 'Ab'], qualities: ['aug'], count: 6 },
          instruction:
            'C augmented, E augmented and A♭ augmented: the same three notes each time, just named from a different root. Watch Keyline call the same keys three different names.',
        },
        {
          spec: { kind: 'chords', roots: ['D', 'F', 'G'], qualities: ['aug'], count: 6 },
          instruction:
            'D, F and G augmented. Build each one as a major triad, then push the fifth up a half step: D F♯ A♯, F A C♯, G B D♯.',
        },
        {
          spec: { kind: 'melody', key: 'C', title: 'Whole-tone run', tokens: WHOLE_TONE, chords: ['I+'] },
          instruction:
            'The whole-tone scale on C, up and back: C, D, E, F♯, G♯, B♭, C. Over a held C augmented chord, every note sounds as if it belongs.',
        },
        {
          spec: { kind: 'melody', key: 'F', title: 'Whole-tone run', tokens: WHOLE_TONE, chords: ['I+'] },
          instruction: 'On F: F, G, A, B, C♯, E♭, F. Only six notes again; the other whole-tone scale.',
        },
      ],
    },
    {
      id: 'W.C',
      act: 102,
      kind: 'cue',
      title: 'The Floating City',
      minutes: 20,
      concepts: ['melody.degrees'],
      home: 'F',
      tempo: 66,
      intro: [
        'The clouds part, and there it is: a city of white towers resting on nothing, its bridges catching the light. The travellers stop talking. The music should feel weightless and enormous at once.',
        'Four passes over F add9, G add9, D♭ add9 and F add9: the Lydian lift, then a chromatic mediant. A spread pad, a long choir line, a harp sweep and finally the theme. At the end you play the theme once more at 66 BPM over everything.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'F', numerals: ['Iadd9', 'IIadd9', '♭VIadd9', 'Iadd9'] },
          instruction:
            'Pass 1, the pad: F add9, G add9, D♭ add9, F add9, a bar each. The G chord brings the Lydian B; the D♭ chord is the city appearing.',
          pass: { name: 'Pad', instrument: 'Strings · soft, sustained' },
        },
        {
          spec: { kind: 'melody', key: 'F', title: 'Pass 2 · Choir', tokens: '3/w | 2/w | 1/w | 3/w' },
          instruction:
            'Pass 2, the choir: A, G, F, A, one long note a bar. Each one sits inside its chord. Hold every note its whole length.',
          pass: { name: 'Choir', instrument: 'Choir · “ah”' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'F',
            title: 'Pass 3 · Harp',
            tokens:
              '1/e 5/e 2^/e 3^/e 5^/e 3^/e 2^/e 5/e | 2/e 6/e 3^/e #4^/e 3^/e #4^/e 3^/e 6/e | b6_/e b3/e b6/e 1^/e b3^/e 1^/e b6/e b3/e | 1/e 5/e 2^/e 3^/e 5^/e 3^/e 2^/e 5/e',
          },
          instruction:
            'Pass 3, the harp: the sweep from W.4 on each chord. The third bar is D♭ major, starting low on D♭: D♭, A♭, D♭, F, A♭ and back.',
          pass: { name: 'Harp', instrument: 'Harp' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'F',
            title: 'Pass 4 · Theme',
            tokens: '5/h 3/q 5/q | 6/h. #4/q | b6/h 1^/h | 5/w',
          },
          instruction:
            'Pass 4, the theme: C, A, C, then D and the Lydian B over G, then D♭ and F over D♭, and home to C. Unhurried; it should sound like looking up.',
          pass: { name: 'Theme', instrument: 'Celesta and flute' },
        },
      ],
    },
  ],
}

export const TENSION_PATH: Act = {
  id: 103,
  path: 'T',
  title: 'Tension / Horror',
  framing:
    'The sound of unease: notes jammed together, the tritone, diminished sevenths that could go anywhere, and lines that creep a half step at a time.',
  missions: [
    {
      id: 'T.1',
      act: 103,
      kind: 'learn',
      title: 'Clusters and seconds',
      minutes: 12,
      concepts: ['interval.m2', 'interval.M2'],
      home: 'Am',
      theory: [DT.clusters],
      unlock: OPENS,
      intro: [
        'Everything so far has been built in thirds. Horror music squeezes the notes closer, to seconds: a half step or a whole step apart. Two notes a second apart rub against each other; three or more together make a cluster, a chord with no clear root that refuses to mean anything except unease.',
        'Start with the two seconds on their own, then play clusters: three neighbouring notes struck together. Keep the hand relaxed and flat; the fingers lie side by side, so clusters are easier to play than they sound.',
      ],
      items: [
        {
          spec: { kind: 'interval', intervals: ['m2', 'M2'], count: 8 },
          instruction:
            'Minor and major seconds from different starting notes. A minor second is the very next key, a major second skips one. Play both notes together and listen to them beat against each other.',
        },
        {
          spec: {
            kind: 'passage',
            title: 'A white-key cluster',
            key: 'Am',
            notes: [...chordAt(['A3', 'B3', 'C4']), ...chordAt(['A3', 'B3', 'C4'], 4)],
          },
          instruction:
            'A, B and C together, three fingers side by side, struck twice. It is part of the A minor scale, yet it sounds nothing like A minor.',
        },
        {
          spec: {
            kind: 'passage',
            title: 'A smear on A minor',
            key: 'Am',
            notes: [
              ...chordAt(['A3', 'C4', 'E4']),
              ...chordAt(['A3', 'B3', 'C4'], 4),
              ...chordAt(['A3', 'C4', 'E4'], 8),
            ],
          },
          instruction:
            'A minor, then the cluster A B C, then A minor again. The safe chord, the smear, the safe chord, which no longer feels quite safe.',
        },
        {
          spec: {
            kind: 'passage',
            title: 'A creeping cluster',
            key: 'Am',
            notes: [
              ...chordAt(['C4', 'C#4', 'D4'], 0, 2),
              ...chordAt(['C#4', 'D4', 'D#4'], 2, 2),
              ...chordAt(['D4', 'D#4', 'E4'], 4, 2),
              ...chordAt(['D#4', 'E4', 'F4'], 6, 2),
            ],
          },
          instruction:
            'Three half steps together, moving up a half step each time: C C♯ D, then C♯ D D♯, D D♯ E, D♯ E F. Keep the shape and slide it, black and white keys alike.',
        },
      ],
    },
    {
      id: 'T.2',
      act: 103,
      kind: 'drill',
      title: 'The tritone',
      minutes: 12,
      concepts: ['interval.TT', 'progression.i-♭v-i'],
      home: 'Am',
      apply: ['Em', 'Dm'],
      theory: [DT.tritone],
      intro: [
        'The tritone is six half steps, exactly half an octave: C to F♯, A to E♭. Medieval theorists called it the devil in music. It splits the octave so evenly that neither note sounds like home, and the ear waits for something to resolve.',
        'Horror cues use it between chords as well as inside them. Two minor chords a tritone apart, A minor to E♭ minor, share no notes at all; the move feels like a floor dropping away. Back to A minor, and you are not sure you have really returned.',
      ],
      items: [
        {
          spec: { kind: 'interval', intervals: ['TT'], count: 6 },
          instruction:
            'Tritones from different notes. Count six half steps up, or find the perfect fifth and come down one. Play them together and listen to the unrest.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', '♭v', 'i'], repeat: 2 },
          instruction:
            'A minor, E♭ minor, A minor. Every note moves. E♭ minor is E♭, G♭ and B♭: three black keys. The bottom note travels a tritone.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', '♭v', 'i'], repeat: 2 },
          instruction: 'E minor, B♭ minor, E minor. B♭ minor is B♭, D♭ and F.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i', '♭v', 'i'], repeat: 2 },
          instruction: 'D minor, A♭ minor, D minor. A♭ minor is A♭, C♭ and E♭; C♭ is the key you know as B.',
        },
      ],
    },
    {
      id: 'T.3',
      act: 103,
      kind: 'learn',
      title: 'Diminished sevenths',
      minutes: 14,
      concepts: ['chord.dim7', 'progression.i-vii°7-i'],
      home: 'Am',
      apply: ['Em', 'Dm'],
      theory: [DT.dim7],
      intro: [
        'Stack three minor thirds and you get the diminished seventh: C, E♭, G♭, A. Every gap is the same size, so the chord has no top or bottom that feels like its root. It was the standard shock chord of silent-film pianists, and it still means danger.',
        'Because the gaps are all equal, there are only three different diminished sevenths; C, E♭, F♯ and A diminished all use the same four notes. In a minor key the one built on the raised seventh, vii°7, pulls hard back to the tonic, so it is used for suspense that resolves.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['dim7'], count: 3 },
          instruction:
            'C diminished seventh: C, E♭, G♭ and A. Three equal steps of three half steps each. Your hand makes an even, slightly stretched shape.',
        },
        {
          spec: { kind: 'chords', roots: ['C#', 'D', 'D#'], qualities: ['dim7'], count: 6 },
          instruction:
            'C♯, D and D♯ diminished sevenths: the other two, and then the first again. Slide the shape up a half step each time.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', 'vii°7', 'i'], repeat: 2 },
          instruction:
            'A minor, G♯ diminished seventh, A minor. The G♯ climbs to A, the F falls to E. Hold the diminished chord a little too long.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', 'vii°7', 'i'], repeat: 2 },
          instruction: 'E minor, D♯ diminished seventh (D♯, F♯, A, C), E minor.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i', 'vii°7', 'i'], repeat: 2 },
          instruction: 'D minor, C♯ diminished seventh (C♯, E, G, B♭), D minor.',
        },
      ],
    },
    {
      id: 'T.4',
      act: 103,
      kind: 'learn',
      title: 'Minor-major seventh',
      minutes: 12,
      concepts: ['chord.mMaj7', 'progression.i-imaj7-i7-imaj7'],
      home: 'Am',
      theory: [DT.mMaj7],
      apply: ['Dm', 'Em'],
      intro: [
        'Take a minor triad and add a major seventh, the note a half step below the octave: A, C, E and G♯. The minor chord wants to be sad; the G♯ grinds against the A above it and turns sadness into dread. It is the classic spy and thriller chord.',
        'It sounds most sinister in motion. Hold the minor chord and walk one note down by half steps: A, G♯, G, then back up to G♯. The chord underneath barely changes, but the creeping line inside it is the whole effect.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['A'], qualities: ['mMaj7'], count: 3 },
          instruction:
            'A minor-major seventh: A, C, E and G♯. Your little finger on G♯, a half step below the A an octave up.',
        },
        {
          spec: { kind: 'chords', roots: ['D', 'E'], qualities: ['mMaj7'], count: 6 },
          instruction:
            'On D: D, F, A, C♯. On E: E, G, B, D♯. Minor triad first, then the half step below the octave.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', 'imaj7', 'i7', 'imaj7'], repeat: 2 },
          instruction:
            'A minor, A minor-major seventh, A minor seventh, and back. Only one note moves: A, G♯, G, G♯. Let it creep.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i', 'imaj7', 'i7', 'imaj7'], repeat: 2 },
          instruction: 'In D minor: the moving note goes D, C♯, C, C♯.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', 'imaj7', 'i7', 'imaj7'], repeat: 2 },
          instruction: 'In E minor the moving note goes E, D♯, D, D♯. Keep the rest of the chord still.',
        },
      ],
    },
    {
      id: 'T.5',
      act: 103,
      kind: 'drill',
      title: 'Chromatic creeping lines and the Phrygian ♭II',
      minutes: 15,
      concepts: ['scale.phrygian', 'progression.i-♭II-i'],
      home: 'Em',
      apply: ['Am', 'Dm'],
      theory: [DT.phrygian, DT.chromatic],
      intro: [
        'Phrygian is natural minor with its second note lowered: E, F, G, A, B, C, D. That half step above the tonic is one of the darkest sounds in music. Its chord, the major ♭II, sits a half step above the tonic and leans heavily back down onto it.',
        'Creeping lines use half steps the same way: a melody that moves only by the smallest step, up or down, never quite deciding where it is going. Footsteps in the corridor; something under the floor.',
      ],
      items: [
        {
          spec: { kind: 'scale', key: 'Em', scale: 'phrygian' },
          instruction:
            'E Phrygian: E, F, G, A, B, C, D, E. All white keys from E. The first step, E to F, is the dark one.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', '♭II', 'i'], repeat: 2 },
          instruction:
            'E minor, F major, E minor. The F chord sits a half step above home and falls back onto it.',
        },
        {
          spec: { kind: 'scale', key: 'Am', scale: 'phrygian' },
          instruction: 'A Phrygian: A, B♭, C, D, E, F, G, A. A minor with B♭.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', '♭II', 'i'], repeat: 2 },
          instruction:
            'A minor, B♭ major, A minor. The B♭ chord leans on the A minor from a half step above.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Am',
            title: 'Creeping up',
            tokens: '1/h #1/h | 2/h 3/h | #3/h 4/h | #4/h 5/h',
            chords: ['i'],
          },
          instruction:
            'A, A♯, B, C, C♯, D, D♯, E: half steps all the way up, over a held A minor chord. Slow and even, like someone climbing the stairs.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Creeping down',
            tokens: '5/h b5/h | 4/h b4/h | 3/h 2/h | b2/h 1/h',
            chords: ['i'],
          },
          instruction:
            'From A down to D by half steps: A, A♭, G, G♭, F, E, E♭, D. The E♭ just before home is the Phrygian ♭2.',
        },
      ],
    },
    {
      id: 'T.C',
      act: 103,
      kind: 'cue',
      title: 'Something in the House',
      minutes: 18,
      concepts: ['melody.degrees'],
      home: 'Am',
      tempo: 60,
      intro: [
        'The power has gone out. She is standing at the bottom of the stairs with a torch, and something upstairs has just stopped moving. Nothing jumps out yet; the music has to make the waiting unbearable.',
        'Three passes over A minor, B♭, A minor-major seventh and G♯ diminished seventh: a quiet pad, a music-box tune that has gone wrong, and a two-note creep that speeds up. At the end you play the creep once more at 60 BPM over everything.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', '♭II', 'imaj7', 'vii°7'] },
          instruction:
            'Pass 1, the pad: A minor, B♭, A minor-major seventh, G♯ diminished seventh, a bar each. Quiet and held; this is the dark room.',
          pass: { name: 'Pad', instrument: 'Strings · tremolo, quiet' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Am',
            title: 'Pass 2 · Music box',
            tokens: '5/q 1^/q 7/q 5/q | 4/q 2/q 1/q r/q | #7/q 2^/q 1^/q #7/q | 6/w',
          },
          instruction:
            'Pass 2, the music box: a child’s tune that does not fit. The B over the B♭ chord clashes on purpose, and the G♯ in the third bar is the minor-major seventh.',
          pass: { name: 'Music box', instrument: 'Celesta · high, detuned' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Am',
            title: 'Pass 3 · Creep',
            tokens: '5/h. 6/q | 5/h. 6/q | 5/q 6/q 5/q 6/q | 5/e 6/e 5/e 6/e 5/e 6/e 5/e 6/e',
          },
          instruction:
            'Pass 3, the creep: E and F, a half step, getting faster each bar. Long, then even quarters, then eighths. The listener knows exactly what that means.',
          pass: { name: 'Creep', instrument: 'Celli and basses' },
        },
      ],
    },
  ],
}

export const DRAMA_PATH: Act = {
  id: 104,
  path: 'D',
  title: 'Drama / Romance',
  framing:
    'The sound of the heart: suspensions that ache before they resolve, the borrowed iv, secondary dominants, inner voices that move, and the major chord at the end of a minor story.',
  missions: [
    {
      id: 'D.1',
      act: 104,
      kind: 'learn',
      title: 'Chains of suspensions',
      minutes: 13,
      concepts: ['progression.Isus4-I-IVsus4-IV-Vsus4-V-I'],
      home: 'C',
      apply: ['G', 'F', 'Bb'],
      unlock: OPENS,
      theory: [DT.suspended],
      intro: [
        'In Act IV each sus4 resolved once, and you breathed out. Romantic writing chains them: every chord arrives suspended, resolves, and the next one arrives suspended again. The music is always reaching and always arriving, which is exactly what longing sounds like.',
        'Here the chain runs through I, IV and V: Csus4 to C, Fsus4 to F, Gsus4 to G, home to C. Each time the fourth falls a half step to the third. Lean on the suspended chord and soften into the resolution.',
      ],
      items: [
        {
          spec: {
            kind: 'progression',
            key: 'C',
            numerals: ['Isus4', 'I', 'IVsus4', 'IV', 'Vsus4', 'V', 'I'],
          },
          instruction:
            'Csus4, C, Fsus4, F, Gsus4, G, C. The falling notes are F to E, B♭ to A, C to B. Keep everything else held.',
        },
        {
          spec: {
            kind: 'progression',
            key: 'G',
            numerals: ['Isus4', 'I', 'IVsus4', 'IV', 'Vsus4', 'V', 'I'],
          },
          instruction: 'In G: Gsus4, G, Csus4, C, Dsus4, D, G. The Dsus4 resolves G down to F♯.',
        },
        {
          spec: {
            kind: 'progression',
            key: 'F',
            numerals: ['Isus4', 'I', 'IVsus4', 'IV', 'Vsus4', 'V', 'I'],
          },
          instruction: 'In F: Fsus4, F, B♭sus4, B♭, Csus4, C, F. B♭sus4 is B♭, E♭ and F.',
        },
        {
          spec: {
            kind: 'progression',
            key: 'Bb',
            numerals: ['Isus4', 'I', 'IVsus4', 'IV', 'Vsus4', 'V', 'I'],
          },
          instruction:
            'In B♭: B♭sus4, B♭, E♭sus4, E♭, Fsus4, F, B♭. Slowly; this one has the most black keys.',
        },
      ],
    },
    {
      id: 'D.2',
      act: 104,
      kind: 'drill',
      title: 'The borrowed iv',
      minutes: 12,
      concepts: ['progression.I-IV-iv-I'],
      home: 'C',
      apply: ['G', 'F', 'D'],
      theory: [DT.modalInterchange],
      intro: [
        'In Act IV you borrowed the minor iv from the parallel minor key. Its most moving use is right after the ordinary major IV: F major, then F minor, then home to C. One note changes, A falls to A♭, and the whole scene turns bittersweet.',
        'You will hear this in almost every film where someone says goodbye. Play the progression in four keys, then a short melody that follows that falling note.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'IV', 'iv', 'I'], repeat: 2 },
          instruction:
            'C, F, F minor, C. Only A moves to A♭ between the middle two chords. Let that one note hurt a little.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'IV', 'iv', 'I'], repeat: 2 },
          instruction: 'In G: G, C, C minor, G. E falls to E♭.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', 'IV', 'iv', 'I'], repeat: 2 },
          instruction: 'In F: F, B♭, B♭ minor, F. D falls to D♭.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I', 'IV', 'iv', 'I'], repeat: 2 },
          instruction: 'In D: D, G, G minor, D. B falls to B♭.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'The falling sixth',
            tokens: '3/h 5/h | 6/w | b6/w | 5/w',
            chords: ['I', 'IV', 'iv', 'I'],
          },
          instruction:
            'E, G, then A over F major, A♭ over F minor, and G over C. The melody sings the note that changes. Hold each one its full length.',
        },
      ],
    },
    {
      id: 'D.3',
      act: 104,
      kind: 'learn',
      title: 'Secondary dominants',
      minutes: 15,
      concepts: ['progression.I-III7-vi', 'progression.I-VI7-ii-V-I'],
      home: 'C',
      apply: ['G', 'F'],
      theory: [DT.secondary],
      intro: [
        'Every chord in a key can have its own dominant seventh, the V7 that would lead to it if it were the tonic. Borrow that chord and the music leans hard towards its target for a moment. In C, E7 is the dominant of A minor and A7 the dominant of D minor.',
        'Romantic scores use them to make an ordinary progression yearn. The G♯ in E7 and the C♯ in A7 are not in C major; they are leading notes that point at the next chord, the way a hand reaches for another.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'III7', 'vi'], repeat: 2 },
          instruction: 'C, E7, A minor. The G♯ in E7 rises to A. E7 is E, G♯, B and D.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'III7', 'vi'], repeat: 2 },
          instruction: 'In G: G, B7, E minor. B7 is B, D♯, F♯ and A; the D♯ rises to E.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'VI7', 'ii', 'V', 'I'], repeat: 2 },
          instruction:
            'C, A7, D minor, G, C. A7 points at D minor, and from there the ordinary ii–V–I takes you home. The C♯ in A7 is the reaching note.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', 'VI7', 'ii', 'V', 'I'], repeat: 2 },
          instruction: 'In F: F, D7, G minor, C, F. D7 is D, F♯, A and C.',
        },
      ],
    },
    {
      id: 'D.4',
      act: 104,
      kind: 'drill',
      title: 'Moving inner voices',
      minutes: 13,
      concepts: ['progression.I-I+-vi/1-I7-IV'],
      home: 'C',
      apply: ['G', 'F', 'D'],
      intro: [
        'Sometimes the most touching motion is in the middle of the chord. Hold C in the bass and C on top, and let one inner note climb by half steps: G, G♯, A, B♭. The chords it makes are C, C augmented, C6 and C7, and the line lands on A in F major.',
        'Nothing dramatic happens on the surface; one voice simply rises. Composers use this to show feelings growing under a calm face. Keep the outer notes perfectly still and let the climbing note sing.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'I+', 'vi/1', 'I7', 'IV'], repeat: 2 },
          instruction:
            'C, C augmented, A minor over C, C7, F. The moving note goes G, G♯, A, B♭, then A in the F chord. Everything else holds.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'I+', 'vi/1', 'I7', 'IV'], repeat: 2 },
          instruction: 'In G: G, G augmented, E minor over G, G7, C. The line: D, D♯, E, F, then E.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', 'I+', 'vi/1', 'I7', 'IV'], repeat: 2 },
          instruction: 'In F: F, F augmented, D minor over F, F7, B♭. The line: C, C♯, D, E♭, then D.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I', 'I+', 'vi/1', 'I7', 'IV'], repeat: 2 },
          instruction: 'In D: D, D augmented, B minor over D, D7, G. The line: A, A♯, B, C, then B.',
        },
      ],
    },
    {
      id: 'D.5',
      act: 104,
      kind: 'learn',
      title: 'The Picardy third',
      minutes: 12,
      concepts: ['progression.i-iv-V-I'],
      home: 'Am',
      apply: ['Dm', 'Em', 'Cm'],
      theory: [DT.picardy],
      intro: [
        'A piece in a minor key can end on a major chord. Composers since the Renaissance have done it, and it is called the Picardy third: the third of the final chord is raised, and after all that minor the ending suddenly opens into light.',
        'In drama it is the moment the letter arrives, the patient wakes, the long night ends. The progression is the minor i–iv–V you know from Act II, with the last chord changed: A minor, D minor, E, and then A major instead of A minor.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', 'iv', 'V', 'I'], repeat: 2 },
          instruction:
            'A minor, D minor, E, A major. The G♯ in E rises to A, and the C♯ in the last chord is the light.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i', 'iv', 'V', 'I'], repeat: 2 },
          instruction: 'In D minor: D minor, G minor, A, D major. F♯ is the Picardy third.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', 'iv', 'V', 'I'], repeat: 2 },
          instruction: 'In E minor: E minor, A minor, B, E major. G♯ is the Picardy third.',
        },
        {
          spec: { kind: 'progression', key: 'Cm', numerals: ['i', 'iv', 'V', 'I'], repeat: 2 },
          instruction:
            'In C minor: C minor, F minor, G, C major. E natural, after all those flats, is the Picardy third.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Am',
            title: 'Into the light',
            tokens: '5/h 3/h | 4/h 6/h | #7_/h 2/h | #3/w',
            chords: ['i', 'iv', 'V', 'I'],
          },
          instruction:
            'A melody over the same chords: E, C, then D, F, then G♯ and B, and finally C♯ over A major. The last note is the Picardy third; hold it.',
        },
      ],
    },
    {
      id: 'D.C',
      act: 104,
      kind: 'cue',
      title: 'Letters Home',
      minutes: 18,
      concepts: ['melody.degrees'],
      home: 'Dm',
      tempo: 70,
      intro: [
        'Years later, she finds his letters in a box in the attic. She reads the last one standing by the window, and at the final line she smiles. The music is sad until that smile.',
        'Three passes over D minor, B♭, A and D major: a string pad, an inner line with a suspension, and the melody, which ends on the Picardy third. At the end you play the melody once more at 70 BPM over everything.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i', '♭VI', 'V', 'I'] },
          instruction:
            'Pass 1, the pad: D minor, B♭, A, D major, a bar each. Soft and joined. The last chord is already the Picardy third; the melody will find it later.',
          pass: { name: 'Pad', instrument: 'Strings · soft' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Pass 2 · Inner line',
            tokens: '5/w | 6/w | 1^/h #7/h | 1^/w',
          },
          instruction:
            'Pass 2, the inner line: A, B♭, then D falling to C♯ over the A chord, a suspension, and D to finish. Hold each note its full length.',
          pass: { name: 'Inner line', instrument: 'Violas' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Pass 3 · Melody',
            tokens: '1/q 3/q 5/h | 6/h 4/q 3/q | 2/h #7_/h | #3/w',
          },
          instruction:
            'Pass 3, the melody: D, F, A, then B♭, G, F, then E and C♯, and at last F♯ over D major. Sing it in your head as you play. The F♯ is her smile.',
          pass: { name: 'Melody', instrument: 'Solo cello' },
        },
      ],
    },
  ],
}

/** All style paths, in the order the course map lists them. */
export const STYLE_PATHS: Act[] = [EPIC_PATH, WONDER_PATH, TENSION_PATH, DRAMA_PATH]
