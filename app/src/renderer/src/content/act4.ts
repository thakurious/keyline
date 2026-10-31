import type { Act } from './types'

export const ACT_4: Act = {
  id: 4,
  title: 'Colour',
  framing:
    'A score sounds expensive because of its colours: a seventh here, a suspension there, a chord borrowed from the darker key. This Act fills your palette.',
  missions: [
    {
      id: '4.1',
      act: 4,
      kind: 'learn',
      title: 'Four-note chords',
      minutes: 14,
      concepts: ['chord.maj7', 'chord.m7', 'chord.dom7'],
      home: 'C',
      apply: ['G', 'F'],
      reads: 10,
      intro: [
        'Add one more note on top of a triad, another third up, and you get a seventh chord. That one extra note changes the mood far more than you would expect: the same C major triad can sound dreamy, bluesy or restless depending on which seventh you put on it.',
        'There are three you will use constantly. A major seventh adds the note a half step below the octave, and sounds soft and wistful. A dominant seventh adds the note a whole step below, and sounds as if it wants to move on. A minor seventh does the same to a minor triad, and sounds mellow. Play each one, and listen to the top note: it is the colour.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['maj7'], count: 3 },
          instruction:
            'Cmaj7: C, E, G and B. Your little finger takes the B, just a half step below the C above. Hold the chord and listen to how that B rubs gently against the C you can almost hear above it.',
        },
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['dom7'], count: 3 },
          instruction:
            'C7: C, E, G and B♭. Only the top note has moved, down to B♭, and the chord now sounds unsettled, as if it is about to go somewhere. That is why it is called a dominant seventh.',
        },
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['m7'], count: 3 },
          instruction:
            'Cm7: C, E♭, G and B♭. Lower the third as well and the chord turns soft and thoughtful. This is the sound of the ii7 chord you will meet in the next mission.',
        },
        {
          spec: { kind: 'chords', roots: ['G'], qualities: ['maj7', 'dom7', 'm7'], count: 6 },
          instruction:
            'All three on G, in any order. Build each one from its name: the triad first, then the seventh, a half step or a whole step below the octave. Gmaj7 needs F♯, and G7 and Gm7 need F.',
        },
        {
          spec: { kind: 'chords', roots: ['F'], qualities: ['maj7', 'dom7', 'm7'], count: 6 },
          instruction:
            'All three on F. Fmaj7 is all white keys, F A C E; F7 needs E♭, and Fm7 needs A♭ and E♭.',
        },
      ],
    },
    {
      id: '4.2',
      act: 4,
      kind: 'drill',
      title: 'Sevenths in a key',
      minutes: 15,
      concepts: ['diatonic.sevenths', 'progression.ii7-V7-Imaj7'],
      home: 'C',
      apply: ['D', 'Bb'],
      reads: 10,
      intro: [
        'Stack sevenths on every note of a key and you get the seventh chords of the key. In C they are Cmaj7, Dm7, Em7, Fmaj7, G7 and Am7: the same major, minor, minor, major, major, minor pattern as the triads, each with its seventh added.',
        'The most useful thing you can do with them is ii7–V7–Imaj7, the progression under countless soundtracks, songs and jazz standards. Play it voice-led, and notice how little your hand moves: each chord’s seventh falls by a step into the next chord.',
      ],
      items: [
        {
          spec: {
            kind: 'diatonic',
            key: 'C',
            size: 'seventh',
            degrees: [1, 2, 3, 4, 5, 6],
            order: 'up',
            call: 'both',
          },
          instruction:
            'The seventh chords of C major, going up: Imaj7, ii7, iii7, IVmaj7, V7, vi7. Every note stays on the white keys. Listen to how the major sevenths shimmer and the minor sevenths soften.',
        },
        {
          spec: {
            kind: 'diatonic',
            key: 'C',
            size: 'seventh',
            degrees: [1, 2, 3, 4, 5, 6],
            order: 'random',
            count: 6,
            call: 'numeral',
          },
          instruction:
            'The same chords, called by numeral only and in random order. Count up from C to find the root, then stack every other white key.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['ii7', 'V7', 'Imaj7'], repeat: 2 },
          instruction:
            'ii7–V7–Imaj7 in C: Dm7, G7, Cmaj7, twice through. Keep the notes the chords share held down, and let the others move to the nearest note.',
        },
        {
          spec: {
            kind: 'diatonic',
            key: 'D',
            size: 'seventh',
            degrees: [1, 2, 3, 4, 5, 6],
            order: 'random',
            count: 6,
            call: 'both',
          },
          instruction:
            'The seventh chords of D major, in random order. F♯ and C♯ appear wherever the chord reaches them; Dmaj7 itself ends on C♯.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['ii7', 'V7', 'Imaj7'], repeat: 2 },
          instruction: 'ii7–V7–Imaj7 in D: Em7, A7, Dmaj7. Same hand movements as in C, one step higher.',
        },
        {
          spec: { kind: 'progression', key: 'Bb', numerals: ['ii7', 'V7', 'Imaj7'], repeat: 2 },
          instruction:
            'ii7–V7–Imaj7 in B♭: Cm7, F7, B♭maj7. A flat key at last; trust the shape you already know, and the black keys will fall under your fingers.',
        },
      ],
    },
    {
      id: '4.3',
      act: 4,
      kind: 'learn',
      title: 'Holding your breath',
      minutes: 12,
      concepts: ['chord.sus4', 'chord.sus2'],
      home: 'C',
      apply: ['G', 'D'],
      reads: 8,
      intro: [
        'A suspended chord swaps the third for a neighbour: the fourth in a sus4, the second in a sus2. Without its third, the chord is neither major nor minor; it hangs in the air, waiting. That waiting is the whole point.',
        'Composers hold a sus chord and then let it resolve to the plain chord, and the listener breathes out with it. In this mission you play the suspended chords and then their resolutions. Listen for the moment the third arrives.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['sus4'], count: 2 },
          instruction:
            'Csus4: C, F and G. The F sits where E would be. Hold it and listen: it sounds open, a little tense, unfinished.',
        },
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['sus2'], count: 2 },
          instruction:
            'Csus2: C, D and G. The second instead of the third. It is softer than sus4, more of a shimmer than a held breath.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['Isus4', 'I', 'Isus2', 'I'] },
          instruction:
            'Csus4 to C, then Csus2 to C. Only one finger moves each time: F falls to E, then D rises to E. Keep the C and G held down throughout.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['Isus4', 'I', 'Vsus4', 'V'] },
          instruction:
            'In G: Gsus4 to G, then Dsus4 to D. In each pair the fourth falls a half step to the third. Make the suspended chord last a moment longer than feels comfortable.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['Vsus4', 'V', 'Isus4', 'I'] },
          instruction:
            'In D, starting away from home: Asus4 to A, then Dsus4 to D. The last resolution lands on the tonic, so it should feel like coming home after holding your breath.',
        },
      ],
    },
    {
      id: '4.4',
      act: 4,
      kind: 'learn',
      title: 'Adding colour',
      minutes: 14,
      concepts: ['chord.add9'],
      home: 'C',
      apply: ['F'],
      reads: 8,
      intro: [
        'Two of the most-used colours in film scoring don’t replace any note: they add one. An add9 chord keeps the triad and adds the ninth, the second an octave up. A 6 chord adds the sixth. Both make a plain major chord sound warmer and more open without making it tense.',
        'They sound best spread out, with the root and fifth low and the other notes higher, the way strings or a synth pad would voice them. On a small keyboard that takes both hands: the left hand plays the root and fifth, the right hand the notes on top.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['add9'], count: 2 },
          instruction:
            'Cadd9 in close position: C, D, E and G. With the D squeezed in next to the C and E it is a little crowded, but you can already hear the extra brightness.',
        },
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['six'], count: 2 },
          instruction:
            'C6: C, E, G and A. The A on top softens the chord; it sounds settled and a little old-fashioned, in a good way.',
        },
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['add9'], count: 2, voicing: 'open' },
          instruction:
            'Cadd9 spread out: C and G low in your left hand, D and E higher in your right. This is the pad sound behind so many emotional cues. Listen to how much more space there is than in the close version.',
        },
        {
          spec: { kind: 'chords', roots: ['F'], qualities: ['add9', 'six'], count: 4, voicing: 'open' },
          instruction:
            'Fadd9 and F6, both spread: F and C in the left hand, the colour notes in the right. Keep the left hand still and let the right hand change the colour on top.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['Iadd9', 'IVadd9', 'Iadd9', 'V'] },
          instruction:
            'A short progression in F with added ninths: Fadd9, B♭add9, Fadd9, then a plain C. Hear how plain the last chord sounds after the coloured ones.',
        },
      ],
    },
    {
      id: '4.5',
      act: 4,
      kind: 'learn',
      title: 'Slash chords and pedal notes',
      minutes: 14,
      concepts: ['progression.I/1-IV/1-V/1-I/1'],
      home: 'C',
      apply: ['D'],
      reads: 8,
      intro: [
        'A slash chord tells you which note to put in the bass: C/E means a C major chord with E at the bottom. Choosing the bass note yourself lets the bass line move smoothly, by step, while the chords above change.',
        'Take that one step further and keep the same bass note under several chords: that is a pedal. When the chords move away from home and the bass refuses to follow, the music builds tension. You need both hands for this: the left hand plays the bass note, the right hand the chord above it.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I/1', 'I/3', 'IV/4', 'V/5'] },
          instruction:
            'C, C/E, F, G: the bass climbs C, E, F, G while the right hand plays the chords above. The C/E is what makes the climb smooth. Left hand on the bass, right hand on the chords.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I/1', 'V/7', 'vi/6', 'IV/4'] },
          instruction:
            'C, G/B, Am, F: now the bass walks down, C, B, A, and then F. That G/B is the most common slash chord there is; it turns a jump in the bass into a step.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I/1', 'IV/1', 'V/1', 'I/1'] },
          instruction:
            'A tonic pedal: C stays in the bass under C, F, G and C. Keep your left hand on C and press it with every chord. Listen to the F and G chords grind against it, and to the relief when C comes back.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I/1', 'IV/1', 'V/1', 'I/1'] },
          instruction: 'The same pedal in D: D in the bass under D, G, A and D.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I/1', 'V/7', 'vi/6', 'IV/4'] },
          instruction:
            'The walking-down bass in D: D, A/C♯, Bm, G. The C♯ in the bass is the step that makes it flow.',
        },
      ],
    },
    {
      id: '4.6',
      act: 4,
      kind: 'learn',
      title: 'Borrowed from the dark side',
      minutes: 14,
      concepts: ['progression.I-iv-I', 'progression.I-♭VI-♭VII-I'],
      home: 'C',
      apply: ['G', 'F'],
      reads: 11,
      intro: [
        'Every major key has a parallel minor with the same tonic: C major and C minor, G major and G minor. Composers constantly borrow chords from the minor into the major. A borrowed chord brings a shadow, or a sudden sense of scale, into a key that was simple a moment ago.',
        'Three borrowings matter most. The minor iv brings nostalgia. ♭VI and ♭VII, together, bring the heroic lift of film music. As you play each one, listen for the single note that has come from the minor key.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'IV', 'iv', 'I'] },
          instruction:
            'C, F, F minor, C. The only difference between the F chords is A becoming A♭. Listen to that A♭ sink to G as you return to C: the sigh at the end of so many cues.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', '♭VI', '♭VII', 'I'] },
          instruction:
            'C, A♭, B♭, C. Both middle chords are borrowed from C minor, and their roots climb by whole steps back home. It sounds like an arrival in triumph.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', '♭VII', 'IV', 'I'] },
          instruction:
            'C, B♭, F, C. The B♭ chord takes the place of G, so there is no leading note pulling home. It sounds broad and confident rather than neat.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'iv', 'I'], repeat: 2 },
          instruction:
            'The borrowed iv in G: G, C minor, G. C minor’s E♭ is the borrowed note; it falls to D as you come home.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', '♭VI', '♭VII', 'I'] },
          instruction: 'The heroic lift in F: F, D♭, E♭, F. Two black-key chords, and then home.',
        },
      ],
    },
    {
      id: '4.7',
      act: 4,
      kind: 'drill',
      title: 'The epic loop and its cousins',
      minutes: 14,
      concepts: ['progression.i-♭VI-♭III-♭VII', 'progression.i-♭VII-♭VI-V'],
      home: 'Am',
      apply: ['Dm', 'Em', 'Cm'],
      reads: 11,
      intro: [
        'You met the epic minor loop in Act II. Now you will play it in more keys, alongside two of its relatives: i–iv–♭VII–♭III, which sounds a little older and sadder, and the Andalusian descent, i–♭VII–♭VI–V, whose bass falls step by step to a major V.',
        'Play each one twice through, voice-led, and aim to keep your hand in one place. These are the loops you will sketch over again and again, so the goal is to play them without thinking.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', '♭VI', '♭III', '♭VII'], repeat: 2 },
          instruction: 'The epic loop in A minor: Am, F, C, G, twice. All white keys.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i', '♭VI', '♭III', '♭VII'], repeat: 2 },
          instruction: 'The epic loop in D minor: Dm, B♭, F, C. The B♭ is the only black key.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', 'iv', '♭VII', '♭III'], repeat: 2 },
          instruction:
            'A cousin: Am, Dm, G, C. The minor iv near the start makes it sound gentler and more wistful than the epic loop.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', '♭VII', '♭VI', 'V'], repeat: 2 },
          instruction:
            'The Andalusian descent in E minor: Em, D, C, B. The last chord, B major, brings in D♯, which pulls straight back up to E.',
        },
        {
          spec: { kind: 'progression', key: 'Cm', numerals: ['i', '♭VI', '♭III', '♭VII'], repeat: 2 },
          instruction:
            'The epic loop in C minor: Cm, A♭, E♭, B♭. Three flats, and the darkest version yet. Keep the same hand movements you used in A minor.',
        },
      ],
    },
    {
      id: '4.8',
      act: 4,
      kind: 'learn',
      title: 'Dorian: the hopeful minor',
      minutes: 14,
      concepts: ['scale.dorian', 'progression.i-IV'],
      home: 'Dm',
      apply: ['Am', 'Em'],
      reads: 5,
      intro: [
        'Dorian is a minor scale with a brighter sixth note. In D minor the sixth is B♭; in D Dorian it is B. That single raised note turns the IV chord from minor into major, and the whole scale from mournful into hopeful.',
        'You will play the D Dorian scale, which is every white key from D to D, then the move that shows it off, i to IV, and a short tune over it. Then the same in A and E. Listen for the raised sixth each time: it is the light coming in.',
      ],
      items: [
        {
          spec: { kind: 'scale', key: 'Dm', scale: 'dorian' },
          instruction:
            'D Dorian: D, E, F, G, A, B, C, D, all white keys. Compare it in your head with D minor, which has B♭; the B is the only difference.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i', 'IV'], repeat: 2 },
          instruction:
            'D minor to G major and back. The D stays under your thumb; F steps up to G and A steps up to B. Listen to the B arrive.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'A Dorian tune in D',
            tokens: '1/q 3/q 5/h | #6/q 5/q 4/h | 3/q 2/q 1/h | #6_/w',
            chords: ['i', 'IV'],
          },
          instruction:
            'A short tune over D minor and G major. The B in the second bar is the third of G, so it is coloured; the tune ends on the B below, leaving the hopeful note hanging.',
        },
        {
          spec: { kind: 'scale', key: 'Am', scale: 'dorian' },
          instruction: 'A Dorian: A, B, C, D, E, F♯, G, A. The F♯ is the raised sixth.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', 'IV'], repeat: 2 },
          instruction: 'A minor to D major. The F♯ in the D chord is the Dorian note.',
        },
        {
          spec: { kind: 'scale', key: 'Em', scale: 'dorian' },
          instruction: 'E Dorian: E, F♯, G, A, B, C♯, D, E. Here the raised sixth is C♯.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', 'IV'], repeat: 2 },
          instruction: 'E minor to A major, whose C♯ is the Dorian sixth. Hopeful, but not quite happy.',
        },
      ],
    },
    {
      id: '4.9',
      act: 4,
      kind: 'learn',
      title: 'Lydian: wonder',
      minutes: 14,
      concepts: ['scale.lydian', 'progression.I-II'],
      home: 'F',
      apply: ['C', 'G'],
      reads: 4,
      intro: [
        'Lydian is a major scale with its fourth note raised by a half step. It keeps all the brightness of major and adds a note that doesn’t want to resolve, so the music seems to float. It is the sound of wonder and of flight.',
        'The easiest Lydian to see is F Lydian, which is every white key from F to F: the B, instead of B♭, is the raised fourth. You will play the scale, the I–II move that shows it off, and a short floating tune, then the same in C and G.',
      ],
      items: [
        {
          spec: { kind: 'scale', key: 'F', scale: 'lydian' },
          instruction:
            'F Lydian: F, G, A, B, C, D, E, F, all white keys. In F major the fourth is B♭; here it is B, and that is the Lydian note.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', 'II'], repeat: 2 },
          instruction:
            'F to G major and back. The G chord carries the B, the raised fourth. Notice how it lifts instead of pulling home.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'A Lydian tune in C',
            tokens: '1/q 3/q 5/h | #4/q 5/q 6/h | 5/q #4/q 3/q 2/q | 2/h #4/h',
            chords: ['I', 'II'],
          },
          instruction:
            'A tune in C Lydian over C and D major. The F♯ is the raised fourth and the third of the D chord. The tune ends on it, floating rather than landing.',
        },
        {
          spec: { kind: 'scale', key: 'C', scale: 'lydian' },
          instruction: 'C Lydian: the C major scale with F♯ instead of F.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'II'], repeat: 2 },
          instruction: 'C to D major and back. Every finger moves up a step; listen for the F♯.',
        },
        {
          spec: { kind: 'scale', key: 'G', scale: 'lydian' },
          instruction: 'G Lydian: G, A, B, C♯, D, E, F♯, G. The C♯ is the raised fourth.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'II'], repeat: 2 },
          instruction: 'G to A major and back, with the C♯ in the A chord making it shine.',
        },
      ],
    },
    {
      id: '4.C',
      act: 4,
      kind: 'cue',
      title: 'Dawn over the Ridge',
      minutes: 20,
      concepts: ['melody.degrees'],
      home: 'D',
      tempo: 70,
      intro: [
        'After a long night’s climb, the travellers reach the top of the ridge just as the sun comes up, and the valley opens out below them. The music should feel like taking a breath of cold, clear air: wonder, not triumph.',
        'The colour is Lydian: D major and E major, back and forth, so the music never quite settles. You will build it in four passes: a sustained pad, a bass line that rises step by step, a broad theme, and a high shimmer on top. Each pass plays over the ones before, and at the end you play the shimmer once more at 70 BPM over everything.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I', 'II', 'I', 'II'] },
          instruction:
            'Pass 1, the pad. D major and E major, twice, voice-led. Every finger moves by a step between the two chords. Hold each chord its full length; a pad never leaves a gap.',
          pass: { name: 'Pad', instrument: 'Strings and choir · sustained' },
        },
        {
          spec: { kind: 'melody', key: 'D', title: 'Pass 2 · Rising bass', tokens: '1/w | 2/w | 3/w | #4/w' },
          instruction:
            'Pass 2, the bass. Your pad plays back as you go. The bass rises one step a bar: D, E, F♯, G♯. Under the third chord the F♯ makes D/F♯, and under the last the G♯ makes E/G♯, so the music keeps climbing even though the chords repeat.',
          pass: { name: 'Rising bass', instrument: 'Celli and basses' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'Pass 3 · Theme',
            tokens: '3/h 5/h | #4/h 6/q 5/q | 3/q 2/q 1/h | 2/w',
          },
          instruction:
            'Pass 3, the theme, broad and unhurried. The G♯ in the second bar is the Lydian note, the raised fourth of D. The theme ends on E rather than D, so it hangs in the air like the view.',
          pass: { name: 'Theme', instrument: 'French horns · broad' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'Pass 4 · Shimmer',
            tokens: '5/q 1^/q 3^/q 1^/q | 6/q 2^/q #4^/q 2^/q | 5/q 1^/q 3^/q 1^/q | 6/q 2^/q #4^/q 2^/q',
          },
          instruction:
            'Pass 4, the shimmer: the notes of each chord, high and even, A D F♯ D over D major and B E G♯ E over E major. Play it lightly and exactly in time; it is the sunlight on top of everything.',
          pass: { name: 'Shimmer', instrument: 'Celesta and harp · high' },
        },
      ],
    },
  ],
}
