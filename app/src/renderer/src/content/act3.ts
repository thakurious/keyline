import type { Act } from './types'

// The tunes are public domain, from the Play System vault's melody library (V4 06), written out with their
// rhythms: Ah! vous dirai-je, maman (c. 1761), Auld Lang Syne, Amazing Grace, Frère Jacques and Ode to Joy.
const TWINKLE = '1/q 1/q 5/q 5/q | 6/q 6/q 5/h | 4/q 4/q 3/q 3/q | 2/q 2/q 1/h'
const TWINKLE_IN_TWOS = '1/q 1/q | 5/q 5/q | 6/q 6/q | 5/h | 4/q 4/q | 3/q 3/q | 2/q 2/q | 1/h'
const AULD_LANG_SYNE = '5_/q | 1/q. 1/e 1/q 3/q | 2/q. 1/e 2/q 3/q | 1/q. 1/e 3/q 5/q | 6/h.'
const AMAZING_GRACE = 'r/h 5_/q | 1/h 3/e 1/e | 3/h 2/q | 1/h 6_/q | 5_/h 5_/q | 1/h 3/e 1/e | 3/h 2/q | 5/h.'
const FRERE_JACQUES = '1/q 2/q 3/q 1/q | 1/q 2/q 3/q 1/q | 3/q 4/q 5/h | 3/q 4/q 5/h'
const MINOR_TUNE = '1/q 2/q 3/q 5/q | 4/q 3/q 4/q 6/q | 5/h #7_/q 2/q | 1/w'
const ODE_QUESTION = '3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q | 1/q 1/q 2/q 3/q | 3/q. 2/e 2/h'
const ODE_ANSWER = '3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q | 1/q 1/q 2/q 3/q | 2/q. 1/e 1/h'
const MOTIF = '1/e 2/e 3/q 5/h'

export const ACT_3: Act = {
  id: 3,
  title: 'The Theme',
  framing:
    'Directors remember the tune. This Act is about finding melodies: playing them, hearing them, building them and putting them over chords.',
  missions: [
    {
      id: '3.1',
      act: 3,
      kind: 'learn',
      title: 'Melodies live in a key',
      minutes: 12,
      concepts: ['melody.degrees'],
      home: 'C',
      apply: ['G', 'F'],
      reads: 4,
      intro: [
        'A melody isn’t really a list of notes. It is a shape: up a step, down a leap, home again. If you learn a tune as scale degrees, as 1, 5, 6 and so on, you can play it in any key, because the shape stays the same and only the starting note moves.',
        'In this mission you play some tunes you probably already know, in C first and then in G and F. Before each one, find the tonic of the key and rest your hand on it. Then let the numbers guide you rather than the note names, and listen for how the same tune sounds a little brighter or darker in each key.',
      ],
      items: [
        {
          spec: { kind: 'melody', key: 'C', title: 'Ah! vous dirai-je, maman in C', tokens: TWINKLE },
          instruction:
            'You will know this one as Twinkle, Twinkle. In degrees it is 1 1 5 5, 6 6 5, then all the way down to 1. Start with your thumb on C and let the shape do the work: a leap up to 5, a step to 6, and then a slow walk home.',
        },
        {
          spec: { kind: 'melody', key: 'G', title: 'Ah! vous dirai-je, maman in G', tokens: TWINKLE },
          instruction:
            'The same tune in G. Put your thumb on G and play exactly the same shape. Degree 4 is now C, and the tune never uses degree 7, so G major’s one black key, F♯, doesn’t appear at all. The key has changed, and your hand has hardly noticed.',
        },
        {
          spec: { kind: 'melody', key: 'F', title: 'Auld Lang Syne in F', tokens: AULD_LANG_SYNE },
          instruction:
            'Auld Lang Syne, in F. It starts on 5 below the tonic, a C, and leaps up to F. Listen to the long-short rhythm on the first beat of each bar; give the long note its full length and let the short one tip you forward.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'F',
            title: 'Amazing Grace in F',
            tokens: AMAZING_GRACE,
            beatsPerBar: 3,
          },
          instruction:
            'Amazing Grace, in three beats to a bar. It reaches down to 6 and 5 below the tonic and climbs back up, so let your hand sit a little lower than usual. The highest note comes right at the end; make it the warmest note of the tune.',
        },
      ],
    },
    {
      id: '3.2',
      act: 3,
      kind: 'ear',
      title: 'Hear it, play it',
      minutes: 10,
      concepts: ['ear.echo'],
      home: 'C',
      apply: ['G'],
      reads: 4,
      intro: [
        'Being able to play back what you hear is the most useful skill a producer has at the keyboard. It is how you get an idea out of your head and into the DAW before it disappears.',
        'You will hear a short phrase, and then play it back. Nothing appears on the lane until you have tried. Sing it quietly in your head first, then find the first note, and think of each move as a step or a leap rather than a note name. You can hear the phrase again as often as you like.',
      ],
      items: [
        {
          spec: { kind: 'echo', key: 'C', length: 3, maxLeap: 2 },
          instruction:
            'Three notes in C major, moving by step and the odd small leap. Listen for where it starts: it always begins on C, E or G.',
        },
        {
          spec: { kind: 'echo', key: 'C', length: 4, maxLeap: 2 },
          instruction:
            'Four notes now. Hum the phrase back before you play it, and notice whether each note goes up or down from the one before.',
        },
        {
          spec: { kind: 'echo', key: 'G', length: 4, maxLeap: 2 },
          instruction:
            'Four notes in G major. The phrases end on a note of the home chord, G, B or D, so if you lose your way, the last note will feel like a place to land.',
        },
        {
          spec: { kind: 'echo', key: 'G', length: 5, maxLeap: 3 },
          instruction:
            'Five notes in G, with leaps of up to a fourth. Take your time: wrong notes cost nothing while you search, and finding it yourself is what trains your ear.',
        },
      ],
    },
    {
      id: '3.3',
      act: 3,
      kind: 'learn',
      title: 'Chord notes and passing notes',
      minutes: 14,
      concepts: ['melody.degrees'],
      home: 'C',
      apply: ['Am'],
      reads: 9,
      intro: [
        'Under most melodies there is a chord, and the melody’s strongest notes usually belong to it. The notes in between, the ones that link one chord note to the next, are called passing notes. Composers lean on chord notes for stability and use passing notes for movement.',
        'In these exercises the chords play quietly underneath you as you go. Notes that belong to the chord are coloured by their part in it, gold for the root, pink for the third, green for the fifth, and passing notes stay blue. Listen for how the coloured notes sound settled and the blue ones sound as if they are on their way somewhere.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'Ah! vous dirai-je, maman over its chords',
            tokens: TWINKLE_IN_TWOS,
            beatsPerBar: 2,
            chords: ['I', 'I', 'IV', 'I', 'IV', 'I', 'V', 'I'],
          },
          instruction:
            'Twinkle again, now with its chords: C, then F, then G at the end. Every note that belongs to the chord under it is coloured; the others are passing notes. Notice how the G on “star” sits on C major, not on F.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'Frère Jacques over one chord',
            tokens: FRERE_JACQUES,
            chords: ['I'],
          },
          instruction:
            'Frère Jacques over a single C major chord. C, E and G are chord notes, so they are coloured; D and F are passing notes that walk between them. This is why a round like this can be sung over itself: it is all one chord.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Am',
            title: 'A tune over i–iv–V–i in A minor',
            tokens: MINOR_TUNE,
            chords: ['i', 'iv', 'V', 'i'],
          },
          instruction:
            'A short tune in A minor over A minor, D minor, E major and A minor again. In the third bar, the G♯ is the third of E major, so it is coloured, and it leans up to A for the ending. Feel how the passing notes, B and C, keep the line moving between the coloured ones.',
        },
      ],
    },
    {
      id: '3.4',
      act: 3,
      kind: 'learn',
      title: 'The five safe notes',
      minutes: 15,
      concepts: ['scale.majorPentatonic', 'scale.minorPentatonic', 'create.improvise'],
      home: 'C',
      apply: ['Am', 'G', 'Em'],
      reads: 4,
      intro: [
        'Take the major scale and leave out its 4th and 7th, the two notes that most often rub against the chords, and you are left with five notes that sound good over almost anything in the key. That is the pentatonic scale, and it is how many players first start improvising.',
        'First you will learn the major pentatonic in C and G and the minor pentatonic in A and E; they share the same notes in pairs, C with A and G with E. Then a loop plays, and you make up a line over it using only those five notes. There is no right answer. Keyline only checks that you stay in the scale, land on a note of each chord as it arrives, and keep playing in every bar.',
      ],
      items: [
        {
          spec: { kind: 'scale', key: 'C', scale: 'majorPentatonic' },
          instruction:
            'C major pentatonic: C, D, E, G, A. It is the C major scale without F and B. Listen to how open it sounds with those two notes gone.',
        },
        {
          spec: { kind: 'scale', key: 'Am', scale: 'minorPentatonic' },
          instruction:
            'A minor pentatonic: A, C, D, E, G. These are the same five notes as C major pentatonic, starting from A, so it sounds darker without a single new note.',
        },
        {
          spec: { kind: 'scale', key: 'G', scale: 'majorPentatonic' },
          instruction: 'G major pentatonic: G, A, B, D, E. Same shape as in C, just starting on G.',
        },
        {
          spec: { kind: 'scale', key: 'Em', scale: 'minorPentatonic' },
          instruction: 'E minor pentatonic: E, G, A, B, D, the same five notes as G major pentatonic.',
        },
        {
          spec: {
            kind: 'create',
            key: 'C',
            brief: 'improvise',
            scale: 'majorPentatonic',
            numerals: ['I', 'V', 'vi', 'IV'],
            repeat: 2,
            tempo: 76,
          },
          mode: 'tempo',
          tempo: 76,
          instruction:
            'Your turn to improvise. After the count-in, C, G, A minor and F loop twice. Play anything from C major pentatonic in the upper part of the keyboard. As each chord arrives, start on one of its outlined notes, then wander. Fewer notes, held longer, usually sound best.',
        },
        {
          spec: {
            kind: 'create',
            key: 'Am',
            brief: 'improvise',
            scale: 'minorPentatonic',
            numerals: ['i', 'bVI', 'bIII', 'bVII'],
            repeat: 2,
            tempo: 76,
          },
          mode: 'tempo',
          tempo: 76,
          instruction:
            'Now the epic loop in A minor, with A minor pentatonic. Same five notes as before, but the backing makes them sound serious. Try repeating a short idea over two chords; repetition makes improvising sound composed.',
        },
      ],
    },
    {
      id: '3.5',
      act: 3,
      kind: 'create',
      title: 'Question and answer',
      minutes: 15,
      concepts: ['create.questionAnswer'],
      home: 'C',
      reads: 12,
      intro: [
        'Many melodies are built in pairs of phrases. The first one asks a question: it stops somewhere that isn’t home, so you wait for more. The second one answers it, and comes home to the tonic. You already know a perfect example: Ode to Joy.',
        'First you will play both halves of Ode to Joy and hear the difference: the question ends on D, the answer on C. Then it is your turn. Over a four-bar backing, make up a two-bar question that ends away from C, and a two-bar answer that ends on C. Keyline checks the endings and the key, never whether it is pretty.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'The question: Ode to Joy, first phrase',
            tokens: ODE_QUESTION,
          },
          instruction:
            'The question. Listen to the last two notes, D and D: the phrase stops one step above home, and it doesn’t feel finished.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'The answer: Ode to Joy, second phrase',
            tokens: ODE_ANSWER,
          },
          instruction:
            'The answer. The first three bars are exactly the same, and only the ending changes: D, then C. One note, and the phrase comes home.',
        },
        {
          spec: {
            kind: 'create',
            key: 'C',
            brief: 'questionAnswer',
            numerals: ['I', 'V', 'V', 'I'],
            tempo: 72,
          },
          mode: 'tempo',
          tempo: 72,
          instruction:
            'Your question and answer, over C, G, G and C. In the first two bars, make up a short phrase and end it on D or G. In the last two, answer it: you can start the same way, but end on C. Keep it simple; four or five notes per phrase is plenty.',
        },
        {
          spec: {
            kind: 'create',
            key: 'C',
            brief: 'questionAnswer',
            numerals: ['I', 'IV', 'V', 'I'],
            tempo: 72,
          },
          mode: 'tempo',
          tempo: 72,
          instruction:
            'Once more, over C, F, G and C. Try making the answer echo the question’s rhythm, so the two halves sound like a pair.',
        },
      ],
    },
    {
      id: '3.6',
      act: 3,
      kind: 'learn',
      title: 'Growing a motif',
      minutes: 12,
      concepts: ['melody.degrees'],
      home: 'C',
      apply: ['D'],
      reads: 4,
      intro: [
        'Film themes are rarely long tunes written in one go. More often they grow from a motif, a handful of notes with a recognisable shape, which the composer repeats, moves to new pitches and turns upside down. That is how a few notes can carry a whole score.',
        'Our motif is four notes: two quick steps up, then a leap of a third, 1 2 3 5. You will play it repeated, then in sequence, where the same shape starts a step higher each time, and then inverted, where every move goes the other way. Listen for how it stays recognisable whatever you do to it.',
      ],
      items: [
        {
          spec: { kind: 'melody', key: 'C', title: 'The motif, twice', tokens: `${MOTIF} | ${MOTIF}` },
          instruction:
            'The motif and its repeat: C D E, then up to G. Play the two quick notes lightly and let the G ring. Repeating it once is enough to make a listener remember it.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'The motif in sequence',
            tokens: '1/e 2/e 3/q 5/h | 2/e 3/e 4/q 6/h | 3/e 4/e 5/q 7/h | 1^/w',
          },
          instruction:
            'A sequence: the same shape starting on C, then D, then E, and then home on the C above. Your hand keeps the same fingering and simply moves up a step each time. Sequences are how a short idea builds tension.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'The motif and its inversion',
            tokens: '1/e 2/e 3/q 5/h | 5/e 4/e 3/q 1/h',
          },
          instruction:
            'The motif, then its inversion. Upside down it starts on G and goes down step, step, leap: G F E C. Notice how it now sounds like an answer to the original.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'The motif in sequence, in D',
            tokens: '1/e 2/e 3/q 5/h | 2/e 3/e 4/q 6/h | 3/e 4/e 5/q 7/h | 1^/w',
          },
          instruction:
            'The sequence in D major. The shape is identical, but now F♯ and C♯ appear. Let the numbers guide you rather than the colours of the keys, and the black keys will fall where they belong.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'The motif and its inversion, in D',
            tokens: '1/e 2/e 3/q 5/h | 5/e 4/e 3/q 1/h',
          },
          instruction:
            'The motif and its inversion in D: D E F♯ A, then A G F♯ D. A question and its answer, made from the same four notes.',
        },
      ],
    },
    {
      id: '3.7',
      act: 3,
      kind: 'ear',
      title: 'The tune in your head',
      minutes: 10,
      concepts: ['ear.echo'],
      home: 'C',
      apply: ['Am'],
      reads: 4,
      intro: [
        'Every producer has had a tune in their head and lost it while hunting for the notes. This mission trains the hunt. You will hear phrases, some of them from tunes you played earlier in this Act, and find them on the keyboard without seeing them first.',
        'Before you play, sing the phrase to yourself and decide two things: which note it starts on, and whether the first move goes up or down. Everything after that is just one step at a time. Any octave counts, so play wherever your hand is comfortable.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'A tune you know, by ear',
            tokens: '1/q 1/q 5/q 5/q | 6/q 6/q 5/h',
            hidden: true,
          },
          instruction:
            'You know this one. It starts on C. Listen for the leap after the first two notes, and play it back.',
        },
        {
          spec: { kind: 'echo', key: 'C', length: 5, maxLeap: 3 },
          instruction:
            'A new five-note phrase in C major. Hum it, find the first note, then follow the ups and downs.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'Another tune you know, by ear',
            tokens: '1/q 2/q 3/q 1/q | 3/q 4/q 5/h',
            hidden: true,
          },
          instruction:
            'Another familiar one, starting on C. It climbs by step, comes back, and then climbs again a little further.',
        },
        {
          spec: { kind: 'echo', key: 'Am', length: 5, maxLeap: 2 },
          instruction:
            'Five notes in A minor. Minor phrases often lean on C and E as well as A, so if you are unsure of the first note, try those.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Am',
            title: 'The A minor tune, by ear',
            tokens: '1/q 2/q 3/q 5/q | 4/q 3/q 4/q 6/q',
            hidden: true,
          },
          instruction:
            'The opening of the A minor tune from Chord notes and passing notes. It starts on A. Can you hear where it turns around?',
        },
      ],
    },
    {
      id: '3.8',
      act: 3,
      kind: 'create',
      title: 'A theme over chords',
      minutes: 15,
      concepts: ['create.theme'],
      home: 'C',
      apply: ['G'],
      reads: 9,
      intro: [
        'Time to write a theme of your own: four bars over I–V–vi–IV, the progression under countless film and pop themes. You already have everything you need: chord notes on the strong beats, passing notes between them, and a phrase that comes home at the end.',
        'Plan the last note before you start, the tonic, and aim for it. When the chords change, start on one of the outlined notes. Afterwards, save your take as a MIDI file from the results screen; it is a real sketch you can drag into your DAW and put strings on.',
      ],
      items: [
        {
          spec: { kind: 'create', key: 'C', brief: 'theme', numerals: ['I', 'V', 'vi', 'IV'], tempo: 72 },
          mode: 'tempo',
          tempo: 72,
          instruction:
            'Your theme in C, over C, G, A minor and F. Four bars, one chord each. Start each bar on a chord note, keep the line moving with passing notes, and end on C. If you like what you play, play it the same way again next time: a theme is something you can repeat.',
        },
        {
          spec: { kind: 'create', key: 'G', brief: 'theme', numerals: ['I', 'V', 'vi', 'IV'], tempo: 72 },
          mode: 'tempo',
          tempo: 72,
          instruction:
            'The same idea in G, over G, D, E minor and C. Try playing your theme from C here, moved up to start on G; the shape will fit, because the chords are the same in every key.',
        },
      ],
    },
    {
      id: '3.C',
      act: 3,
      kind: 'cue',
      title: 'The Letter',
      minutes: 20,
      concepts: ['melody.degrees'],
      home: 'F',
      tempo: 66,
      intro: [
        'A kitchen table, late at night. Someone is reading a letter from far away, and the music has to hold the moment without saying too much: a warm string bed, a bass that hardly moves, and a single violin carrying the tune.',
        'You will build it in three passes over F, D minor, B♭ and F: the low strings, then the string bed, then the violin theme on top, each one played over the passes before it. To finish, you play the theme once more at 66 BPM over everything. Play it as legato as you can; a solo violin never lets the line break.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'F',
            title: 'Pass 1 · Low strings',
            tokens: '1/w | 6_/w | 4_/w | 1/w',
          },
          instruction:
            'Pass 1, the low strings. Four long notes: F, D, B♭, and F again, a whole bar each. Hold each one right up to the next.',
          pass: { name: 'Low strings', instrument: 'Celli and basses · roots' },
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', 'vi', 'IV', 'I'] },
          instruction:
            'Pass 2, the string bed. Your bass plays back as you go. Four chords, voice-led: keep the notes the chords share held down, and move the others as little as you can. The last move, from B♭ back to F, is the “amen” ending you hear at the end of hymns.',
          pass: { name: 'String bed', instrument: 'Violas and second violins · chords' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'F',
            title: 'Pass 3 · Solo violin',
            tokens: '3/h 5/h | 6/h. 5/q | 4/h 6/q 4/q | 3/w',
          },
          instruction:
            'Pass 3, the solo violin. The bass and the string bed play under you. Join every note to the next, and let the D in the second bar swell a little; it is the highest note of the cue. The theme ends on A, the third of F, which sounds warmer than ending on F itself.',
          pass: { name: 'The letter', instrument: 'Solo violin · legato' },
        },
      ],
    },
  ],
}
