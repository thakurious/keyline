import type { Act } from './types'

export const ACT_2: Act = {
  id: 2,
  title: 'The Chord Chart',
  framing:
    'A session player reads a chord chart and plays it without thinking. This Act gives you the chords every chart is made of, and the habit of moving between them smoothly.',
  missions: [
    {
      id: '2.1',
      act: 2,
      kind: 'learn',
      title: 'Three notes make a chord',
      minutes: 12,
      concepts: ['triad.major', 'triad.minor'],
      home: 'C',
      apply: ['G', 'F'],
      reads: 7,
      intro: [
        'A chord is three notes played together, each a skip apart: a root, a third above it and a fifth above that. On the keyboard that is a simple shape. Put your thumb on the root, skip a key, middle finger, skip a key, little finger.',
        'The middle note decides the mood. Move only that finger down one key and a bright major chord turns into a darker minor one. You will use that one small movement for the rest of your life as a producer.',
      ],
      items: [
        {
          spec: { kind: 'chord', root: 'C', quality: 'major' },
          instruction:
            'C major: C, E and G, with fingers 1, 3 and 5. Press all three together and hold them.',
        },
        {
          spec: { kind: 'chord', root: 'C', quality: 'minor' },
          instruction:
            'C minor. Keep your thumb and little finger where they are and move only the middle finger down to E♭. Listen to how the mood drops.',
        },
        {
          spec: { kind: 'chords', roots: ['C'], qualities: ['major', 'minor'], count: 8 },
          instruction:
            'Back and forth between the two, as asked. Your hand shouldn’t move; one finger does all the work.',
        },
        {
          spec: { kind: 'chords', roots: ['G'], qualities: ['major', 'minor'], count: 6 },
          instruction: 'The same on G. G major is G, B and D; for G minor, the middle finger moves to B♭.',
        },
        {
          spec: { kind: 'chords', roots: ['F'], qualities: ['major', 'minor'], count: 6 },
          instruction: 'And on F. F major is F, A and C; F minor moves the middle finger to A♭.',
        },
      ],
    },
    {
      id: '2.2',
      act: 2,
      kind: 'drill',
      title: 'Any major or minor chord',
      minutes: 12,
      concepts: ['triad.major', 'triad.minor'],
      home: 'C',
      apply: ['D', 'A', 'E'],
      reads: 7,
      intro: [
        'You don’t need to memorise twelve major chords. You need one distance: from the root, count four keys up for the major third, then three more for the fifth. For minor, it is three, then four.',
        'After a few rounds your hand learns the shape and you stop counting altogether. Work slowly; a correct chord found in three seconds beats a wrong one found in one.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['C', 'G', 'F'], qualities: ['major', 'minor'], count: 10 },
          instruction: 'Chords on the three roots you already know, in a random order.',
        },
        {
          spec: { kind: 'chords', roots: ['D', 'A', 'E'], qualities: ['major'], count: 8 },
          instruction:
            'New roots. D, A and E major each put one black key in the middle of the shape. Find the root, then count four keys up.',
        },
        {
          spec: { kind: 'chords', roots: ['D', 'A', 'E'], qualities: ['minor'], count: 8 },
          instruction:
            'And their minor versions. These three are all white keys, which can feel strange after the majors.',
        },
        {
          spec: {
            kind: 'chords',
            roots: ['C', 'G', 'F', 'D', 'A', 'E'],
            qualities: ['major', 'minor'],
            count: 12,
          },
          instruction: 'Everything mixed. Read the name, find the root, place the shape.',
        },
      ],
    },
    {
      id: '2.3',
      act: 2,
      kind: 'learn',
      title: 'The tense one',
      minutes: 8,
      concepts: ['triad.dim'],
      home: 'C',
      reads: 7,
      intro: [
        'Stack two minor thirds and you get the diminished chord. It contains a tritone between its bottom and top notes, and your ear won’t let it rest. That restlessness is useful: composers use it when the music needs to lean towards somewhere else.',
        'In a major key there is exactly one of these, built on the seventh note. In C major that is B, D and F.',
      ],
      items: [
        {
          spec: { kind: 'chord', root: 'B', quality: 'dim' },
          instruction:
            'B diminished: B, D and F, all white keys. Play it, hold it, and listen to how much it wants to move.',
        },
        {
          spec: { kind: 'chords', roots: ['B', 'F#', 'C#'], qualities: ['dim'], count: 6 },
          instruction:
            'Diminished chords on three roots. Count three keys up, then three more. Notice the shape is narrower than a minor chord.',
        },
        {
          spec: { kind: 'chords', roots: ['C', 'B', 'D'], qualities: ['major', 'minor', 'dim'], count: 9 },
          instruction:
            'All three kinds mixed. Major, minor and diminished differ only in where the middle and top fingers land.',
        },
      ],
    },
    {
      id: '2.4',
      act: 2,
      kind: 'learn',
      title: 'The seven chords of a key',
      minutes: 14,
      concepts: ['diatonic.triads'],
      home: 'C',
      apply: ['G', 'F'],
      reads: 9,
      intro: [
        'Build a chord on each note of the C major scale, using only notes from the scale, and you get seven chords: major, minor, minor, major, major, minor, diminished. That pattern is the same in every major key there is.',
        'Keep the same hand shape and slide it up one white key at a time. The shape stays the same; the scale decides which chords come out major and which minor.',
      ],
      items: [
        {
          spec: { kind: 'diatonic', key: 'C' },
          instruction:
            'Up through the seven chords of C major. Say the numeral to yourself as you play each one.',
        },
        {
          spec: { kind: 'diatonic', key: 'C', order: 'down' },
          instruction:
            'Now coming down from vii° to I. Listen for which ones sound bright and which sound dark.',
        },
        {
          spec: { kind: 'diatonic', key: 'G' },
          instruction:
            'The seven chords of G major. The pattern of major and minor is identical; only the F♯ is new. It shows up in chords iii, V and vii°.',
        },
        {
          spec: { kind: 'diatonic', key: 'F' },
          instruction: 'And F major, where B♭ appears in chords ii, IV and vii°.',
        },
      ],
    },
    {
      id: '2.5',
      act: 2,
      kind: 'drill',
      title: 'Numbers under your fingers',
      minutes: 12,
      concepts: ['diatonic.triads'],
      home: 'C',
      apply: ['G', 'D'],
      reads: 9,
      intro: [
        'In a session, nobody says “play A minor”. They say “go to the six”. Thinking in numbers means a progression lives in your hands as a shape you can take to any key.',
        'This mission calls chords by numeral only. Find the scale note first, then build the chord on it using the key’s notes.',
      ],
      items: [
        {
          spec: { kind: 'diatonic', key: 'C', order: 'random', count: 10, call: 'numeral' },
          instruction: 'Numerals in C major. Count up from C to find the root, then place the shape.',
        },
        {
          spec: { kind: 'diatonic', key: 'G', order: 'random', count: 10, call: 'numeral' },
          instruction: 'The same in G major. vi is now E minor and V is D major.',
        },
        {
          spec: { kind: 'diatonic', key: 'D', order: 'random', count: 10, call: 'numeral' },
          instruction: 'D major, with F♯ and C♯. vii° here is C♯ diminished.',
        },
      ],
    },
    {
      id: '2.6',
      act: 2,
      kind: 'learn',
      title: 'Turning chords over',
      minutes: 14,
      concepts: ['inversions.triads'],
      home: 'C',
      apply: ['G'],
      reads: 10,
      intro: [
        'A chord doesn’t have to have its root at the bottom. Move the root up an octave and the third becomes the lowest note; that is first inversion. Do it again and the fifth is at the bottom; that is second inversion. It is the same chord, but it sits differently under the hand and sounds a little lighter.',
        'Inversions matter because they let you move from chord to chord without your hand jumping. The next mission depends on them.',
      ],
      items: [
        {
          spec: { kind: 'diatonic', key: 'C', degrees: [1], inversions: [0, 1, 2] },
          instruction:
            'C major three ways: root position, first inversion (E at the bottom), second inversion (G at the bottom).',
        },
        {
          spec: { kind: 'diatonic', key: 'C', degrees: [1, 4, 5], inversions: [0, 1, 2] },
          instruction: 'I, IV and V in all three positions. Notice that the top note changes each time.',
        },
        {
          spec: {
            kind: 'diatonic',
            key: 'C',
            degrees: [1, 2, 4, 5, 6],
            inversions: [0, 1, 2],
            order: 'random',
            count: 10,
          },
          instruction:
            'Mixed chords and positions. Find the chord first, then decide which note goes at the bottom.',
        },
        {
          spec: { kind: 'diatonic', key: 'G', degrees: [1, 4, 5], inversions: [1, 2] },
          instruction:
            'The turned-over shapes of G, C and D in G major. Same shapes as in C, moved up to a new starting place.',
        },
      ],
    },
    {
      id: '2.7',
      act: 2,
      kind: 'learn',
      title: 'Moving smoothly',
      minutes: 14,
      concepts: ['voiceLeading'],
      home: 'C',
      apply: ['G', 'F'],
      reads: 10,
      intro: [
        'Here is the rule that makes chord changes sound like music rather than a keyboard player hopping around: keep any note the two chords share, and move the others to the nearest note of the next chord.',
        'From C major to F major, the C is shared, so it stays down while E steps up to F and G steps up to A. The lane shows you the shapes; your job is to feel how little your hand needs to move. This is how a string section changes chords, and it is what makes a pad sound expensive.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'IV', 'V', 'I'], repeat: 2 },
          instruction:
            'I, IV, V, I. Keep shared notes held down and move the rest by the smallest step you can.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'vi', 'IV', 'V'], repeat: 2 },
          instruction: 'I, vi, IV, V. From C to A minor, two notes stay where they are and only one moves.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I', 'IV', 'V', 'I'], repeat: 2 },
          instruction:
            'I, IV, V, I in G major. The shapes are the same as in C; only the starting place has moved.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', 'IV', 'V', 'I'], repeat: 2 },
          instruction: 'And in F major. If your hand jumps, look for the note the two chords have in common.',
        },
      ],
    },
    {
      id: '2.8',
      act: 2,
      kind: 'learn',
      title: 'The chords of a minor key',
      minutes: 14,
      concepts: ['diatonic.triads', 'progression.i-iv-V-i'],
      home: 'Am',
      apply: ['Dm', 'Em'],
      reads: 9,
      intro: [
        'A minor key has its own seven chords: i, ii°, ♭III, iv, v, ♭VI and ♭VII. The ♭VI and ♭VII are the big, cinematic ones you hear in film and trailer music all the time.',
        'There is one twist. The v chord in a natural minor key is minor, and it doesn’t pull home very strongly. So composers usually raise one note and make it major: in A minor, G becomes G♯ and E minor becomes E major. You will play both and hear the difference.',
      ],
      items: [
        {
          spec: { kind: 'diatonic', key: 'Am' },
          instruction:
            'The seven chords of A minor, all white keys. Listen to ♭VI (F) and ♭VII (G), the two big ones.',
        },
        {
          spec: { kind: 'diatonic', key: 'Am', degrees: [1, 4, 5], raisedSeventh: true },
          instruction: 'i, iv and the major V. The G♯ in E major is what makes it lean back towards A.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', 'iv', 'V', 'i'], repeat: 2 },
          instruction: 'i, iv, V, i in A minor. Hold shared notes and move the rest by step.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i', 'iv', 'V', 'i'], repeat: 2 },
          instruction: 'The same in D minor. The major V is A major, with C♯.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', 'iv', 'V', 'i'], repeat: 2 },
          instruction: 'And in E minor, where the major V is B major, with D♯.',
        },
      ],
    },
    {
      id: '2.9',
      act: 2,
      kind: 'drill',
      title: 'Four progressions you’ll use forever',
      minutes: 15,
      concepts: [
        'progression.I-V-vi-IV',
        'progression.vi-IV-I-V',
        'progression.I-vi-IV-V',
        'progression.i-♭VI-♭III-♭VII',
      ],
      home: 'C',
      apply: ['G', 'D', 'Em'],
      reads: 9,
      intro: [
        'A handful of progressions sit underneath a huge amount of music, from pop songs to film scores. Knowing them by number means you can play them in any key the moment someone names it.',
        'Each one has its own mood. I–V–vi–IV is open and hopeful. vi–IV–I–V starts in the shadows and climbs out. The minor loop i–♭VI–♭III–♭VII is the epic one: determined, heroic, a little sad.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'V', 'vi', 'IV'], repeat: 2 },
          instruction: 'I, V, vi, IV in C. Keep it smooth: every change should be a small movement.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['vi', 'IV', 'I', 'V'], repeat: 2 },
          instruction:
            'vi, IV, I, V in G. Starting on the minor chord gives the whole loop a more serious feeling.',
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I', 'vi', 'IV', 'V'], repeat: 2 },
          instruction: 'I, vi, IV, V in D, the classic sound of a ballad.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', '♭VI', '♭III', '♭VII'], repeat: 2 },
          instruction:
            'The epic minor loop in A minor: A minor, F, C, G. Play it slowly and it sounds noble; faster and it drives.',
        },
        {
          spec: { kind: 'progression', key: 'Em', numerals: ['i', '♭VI', '♭III', '♭VII'], repeat: 2 },
          instruction: 'The same loop in E minor: E minor, C, G, D.',
        },
      ],
    },
    {
      id: '2.10',
      act: 2,
      kind: 'ear',
      title: 'Home, away and back',
      minutes: 12,
      concepts: ['progression.I-IV-V-I', 'progression.i-iv-V-i'],
      home: 'C',
      apply: ['Am'],
      reads: 11,
      intro: [
        'Chords have jobs. The I chord is home: if a piece ends on it, nothing feels missing. The V chord leans back towards home, and the IV chord feels like setting off somewhere. The way a phrase ends, called a cadence, decides whether it sounds finished, hopeful or surprised.',
        'Play each ending and really listen to the last two chords. This is the beginning of choosing chords by ear rather than by rule.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'IV', 'V', 'I'] },
          instruction: 'V to I, the perfect cadence. It sounds like a full stop.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'V', 'IV', 'I'] },
          instruction: 'IV to I, the plagal cadence. Softer than V to I, often called the amen ending.',
        },
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I', 'IV', 'V', 'vi'] },
          instruction:
            'V to vi, the deceptive cadence. Your ear expects home and gets A minor instead. Film composers use this to keep a scene open.',
        },
        {
          spec: { kind: 'progression', key: 'Am', numerals: ['i', 'iv', 'V', 'i'] },
          instruction:
            'The perfect cadence in a minor key. The major V makes the return to A minor feel inevitable.',
        },
      ],
    },
    {
      id: '2.C',
      act: 2,
      kind: 'cue',
      title: 'The Long Road Home',
      minutes: 20,
      concepts: ['progression.I-vi-IV-V'],
      home: 'D',
      allowTempo: true,
      tempo: 72,
      intro: [
        'Dusk. After everything, the hero sees the lights of the village again. The strings carry the moment, and the melody arrives just as the camera finds the house.',
        'The progression is I–vi–IV–V in D major. You will build it in four passes, the way you would in your own sessions: bass, harmony, melody, then a counter-line for the horn. Each pass you record plays back under the next, and at the end you play the horn line once more at 72 BPM over the whole cue.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'Pass 1 · Celli and basses',
            tokens: '1/w | 6_/w | 4_/w | 5_/w',
          },
          instruction:
            'Pass 1, celli and basses. The roots: D, B, G, A, a whole bar each. Hold each one right up to the next.',
          pass: { name: 'Bass pass', instrument: 'Celli and basses · roots' },
        },
        {
          spec: { kind: 'progression', key: 'D', numerals: ['I', 'vi', 'IV', 'V'], startInversion: 1 },
          instruction:
            'Pass 2, violas. Your bass line plays back as you go. The four chords, voice-led from a first-inversion D. Keep shared notes held.',
          pass: { name: 'Harmony pass', instrument: 'Violas · voice-led chords' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'Pass 3 · Violins',
            tokens: '5/h 3/q 4/q | 3/h 1/h | 6_/q 1/q 2/q 1/q | 2/w',
          },
          instruction:
            'Pass 3, the violin melody. The bass and violas play back under you. Join every note to the next, and give the long notes their full length.',
          pass: { name: 'Melody pass', instrument: 'Violins I · legato' },
        },
        {
          spec: { kind: 'melody', key: 'D', title: 'Pass 4 · French horn', tokens: '3/w | 3/w | 4/w | 4/w' },
          instruction:
            'Pass 4, the horn. Just two notes, F♯ and G, a whole bar each. Over the A chord, that G adds a gentle tension that resolves when the scene returns home.',
          pass: { name: 'Counter-line', instrument: 'French horn' },
        },
      ],
    },
  ],
}
