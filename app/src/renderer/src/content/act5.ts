import type { PassageNote } from '@/engine/generators/spec'
import type { Act } from './types'

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** A note by scientific pitch name, C4 being middle C (MIDI 60): "F#3", "Bb2". */
function pitch(name: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name)
  if (!m) throw new Error(`Not a pitch: ${name}`)
  const [, letter = 'C', acc, octave = '4'] = m
  return 12 * (Number(octave) + 1) + (PC[letter] ?? 0) + (acc === '#' ? 1 : acc === 'b' ? -1 : 0)
}

/** One chord, held for a bar, written in the register it must sound in. */
function chordAt(names: string[], start = 0, dur = 4): PassageNote[] {
  return names.map((n) => ({ midi: pitch(n), start, dur }))
}

/** The same chord played twice, so it can be heard and felt before moving on. */
const twice = (names: string[]) => [...chordAt(names, 0), ...chordAt(names, 4)]

const DT = {
  ranges: 'dt.v1-07.03',
  registers: 'dt.v1-07.04',
  spacing: 'dt.v1-07.05',
  doubling: 'dt.v1-07.06',
  balance: 'dt.v1-07.07',
  texture: 'dt.v1-07.08',
  families: 'dt.v1-07.02',
  scoreOrder: 'dt.v1-07.10',
  pianoSketch: 'dt.v1-07.11',
}

const OSTINATO = '1/e 1/e 5/q 1/e 1/e 5/q'
const ROLLING = '1/e 5/e 1^/e 5/e 3/e 5/e 1^/e 5/e'
const EPIC = ['i', '♭VI', '♭III', '♭VII']

export const ACT_5: Act = {
  id: 5,
  title: 'The Score',
  framing:
    'Now everything goes into an orchestra. This Act is about register, spacing, doubling and building a real cue one pass at a time, the way you will in your own sessions.',
  missions: [
    {
      id: '5.1',
      act: 5,
      kind: 'learn',
      title: 'Where instruments live',
      minutes: 14,
      concepts: ['orchestration.register'],
      home: 'C',
      theory: [DT.ranges, DT.registers],
      intro: [
        'The same chord means something different depending on where you play it. Low down it is dark and heavy, the world of cellos, basses and tubas. In the middle it is warm and clear, where violas, horns and the human voice live. High up it is bright and thin, the register of violins, flutes and glockenspiel.',
        'In this mission the octave matters, so you will use your octave buttons. When an exercise sits below or above your keyboard, the play view tells you which way to press. Play each chord and listen to how its weight changes, then play a short theme in three registers and imagine which instrument would play it.',
      ],
      items: [
        {
          spec: {
            kind: 'passage',
            title: 'C major, low',
            key: 'C',
            notes: twice(['C2', 'E2', 'G2']),
            keepRegister: true,
            skills: ['orchestration.register'],
          },
          instruction:
            'C major down where the cellos and basses play. Press your octave button down once. Listen to how thick and murky the close chord is this low: the notes are too near each other for the ear to separate.',
        },
        {
          spec: {
            kind: 'passage',
            title: 'C major, middle',
            key: 'C',
            notes: twice(['C4', 'E4', 'G4']),
            keepRegister: true,
            skills: ['orchestration.register'],
          },
          instruction:
            'The same chord around middle C, with your octave buttons back in the middle. This is where violas and horns sit: every note is clear, and the chord sounds warm.',
        },
        {
          spec: {
            kind: 'passage',
            title: 'C major, high',
            key: 'C',
            notes: twice(['C6', 'E6', 'G6']),
            keepRegister: true,
            skills: ['orchestration.register'],
          },
          instruction:
            'Up where the flutes and the top of the violins play. Press octave up twice. The chord is bright and light, almost glassy, and has no weight at all.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'A theme, low',
            tokens: '1/q 3/q 5/q 3/q | 4/q 2/q 1/h',
            register: 36,
          },
          instruction:
            'A short theme in the basses’ register, octave down once. It sounds grave and serious, a little ominous.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'A theme, middle',
            tokens: '1/q 3/q 5/q 3/q | 4/q 2/q 1/h',
            register: 60,
          },
          instruction:
            'The same theme from middle C, the register of a horn or a cello singing high. It sounds noble and warm.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'A theme, high',
            tokens: '1/q 3/q 5/q 3/q | 4/q 2/q 1/h',
            register: 84,
          },
          instruction:
            'And up in the flute’s register, octave up twice. Now it sounds innocent, even playful. Same notes, a completely different character.',
        },
      ],
    },
    {
      id: '5.2',
      act: 5,
      kind: 'learn',
      title: 'Spacing a chord',
      minutes: 14,
      concepts: ['orchestration.spacing'],
      home: 'C',
      apply: ['D'],
      theory: [DT.spacing],
      intro: [
        'An orchestra spaces its chords the way nature spaces the harmonic series: wide gaps at the bottom, close together at the top. A low C with the G a fifth above and the rest higher up sounds full and clean. Pack the same notes tightly down low and they turn to mud.',
        'You will hear both, using both hands and your octave buttons. Listen to the bottom of each chord: in the spaced versions you can hear every note, and the whole chord rings.',
      ],
      items: [
        {
          spec: {
            kind: 'passage',
            title: 'C major packed low',
            key: 'C',
            notes: twice(['C2', 'E2', 'G2', 'C3']),
            keepRegister: true,
            skills: ['orchestration.spacing'],
          },
          instruction:
            'C major packed tightly down low, octave down once. Listen to the rumble: the E and G are too close to the C to be heard clearly.',
        },
        {
          spec: {
            kind: 'passage',
            title: 'C major spaced like an orchestra',
            key: 'C',
            notes: twice(['C2', 'G2', 'E3', 'G3', 'C4']),
            keepRegister: true,
            skills: ['orchestration.spacing'],
          },
          instruction:
            'The same chord spaced out: C and G low in your left hand, E, G and C higher in your right. A fifth at the bottom, closer notes above. Hear how much clearer and richer it is.',
        },
        {
          spec: {
            kind: 'passage',
            title: 'C major close and high',
            key: 'C',
            notes: twice(['C5', 'E5', 'G5', 'C6']),
            keepRegister: true,
            skills: ['orchestration.spacing'],
          },
          instruction:
            'High up, close spacing is fine, octave up once. The violins play chords like this all the time; at this height the notes don’t blur.',
        },
        {
          spec: {
            kind: 'passage',
            title: 'D major spaced like an orchestra',
            key: 'D',
            notes: twice(['D2', 'A2', 'F#3', 'A3']),
            keepRegister: true,
            skills: ['orchestration.spacing'],
          },
          instruction:
            'D major spaced: D and A low, then F♯ and A above, octave down once. The open fifth at the bottom gives it weight without mud.',
        },
        {
          spec: {
            kind: 'passage',
            title: 'D major close and high',
            key: 'D',
            notes: twice(['D5', 'F#5', 'A5']),
            keepRegister: true,
            skills: ['orchestration.spacing'],
          },
          instruction: 'And D major close and high, octave up once: bright and clear, like a violin section.',
        },
      ],
    },
    {
      id: '5.3',
      act: 5,
      kind: 'learn',
      title: 'Four-part strings',
      minutes: 18,
      concepts: ['melody.degrees'],
      home: 'G',
      apply: ['D'],
      theory: [DT.spacing, DT.texture],
      intro: [
        'A string section usually plays in four parts: basses and cellos at the bottom, violas, second violins and first violins on top. Each part is a line of its own, and together they make the chords. Choir music works the same way, soprano, alto, tenor and bass.',
        'On a small keyboard you record the parts one at a time, the way you would in a DAW, and each one plays back under the next. The progression is I–IV–V–I. Listen as each line arrives: the chord fills in from the bottom up.',
      ],
      items: [
        {
          spec: { kind: 'melody', key: 'G', title: 'Basses and cellos', tokens: '1_/w | 4_/w | 5_/w | 1_/w' },
          instruction: 'The bass line in G: G, C, D, G, a whole bar each. The roots of the four chords.',
        },
        {
          spec: { kind: 'melody', key: 'G', title: 'Violas', tokens: '5/w | 6/w | 5/w | 5/w' },
          instruction:
            'The violas: D, E, D, D. A part that barely moves. Inner parts often do, which is what makes them easy to play and pleasant to hear.',
          ghostsFrom: [0],
        },
        {
          spec: { kind: 'melody', key: 'G', title: 'Second violins', tokens: '1^/w | 1^/w | 7/w | 1^/w' },
          instruction:
            'The second violins: G, G, F♯, G. The F♯ is the leading note in the D chord, and it rises back to G at the end.',
          ghostsFrom: [0, 1],
        },
        {
          spec: { kind: 'melody', key: 'G', title: 'First violins', tokens: '3^/w | 4^/w | 2^/w | 3^/w' },
          instruction:
            'The first violins on top: B, C, A, B. Now all four parts sound, and you can hear the whole chord progression in four simple lines.',
          ghostsFrom: [0, 1, 2],
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'Basses and cellos in D',
            tokens: '1_/w | 4_/w | 5_/w | 1_/w',
          },
          instruction: 'The same four parts in D. The bass: D, G, A, D.',
        },
        {
          spec: { kind: 'melody', key: 'D', title: 'Violas in D', tokens: '5/w | 6/w | 5/w | 5/w' },
          instruction: 'The violas in D: A, B, A, A. Again the inner part hardly moves.',
          ghostsFrom: [4],
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'Second violins in D',
            tokens: '1^/w | 1^/w | 7/w | 1^/w',
          },
          instruction: 'The second violins in D: D, D, C♯, D, the leading note rising home.',
          ghostsFrom: [4, 5],
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'First violins in D',
            tokens: '3^/w | 4^/w | 2^/w | 3^/w',
          },
          instruction: 'The first violins: F♯, G, E, F♯. Listen to all four lines together under you.',
          ghostsFrom: [4, 5, 6],
        },
      ],
    },
    {
      id: '5.4',
      act: 5,
      kind: 'learn',
      title: 'Doubling',
      minutes: 12,
      concepts: ['orchestration.doubling'],
      home: 'D',
      theory: [DT.doubling],
      intro: [
        'When a line needs more weight, orchestras double it: the same notes an octave apart, played by two instruments, say violins with flutes above, or cellos with basses below. The line becomes bigger and richer without becoming a chord.',
        'At the keyboard you double with one hand, thumb on the lower note and little finger on the upper one, an octave apart. Keep your hand in that stretched shape and move it as one piece.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'A theme, single',
            tokens: '1/q 3/q 5/q 3/q | 4/q 6/q 5/h | 3/q 2/q 1/q 2/q | 1/w',
          },
          instruction: 'A short theme in D, a single line. Learn its shape before you double it.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'The theme in octaves',
            tokens: '1/q 3/q 5/q 3/q | 4/q 6/q 5/h | 3/q 2/q 1/q 2/q | 1/w',
            double: 'up',
          },
          instruction:
            'The same theme in octaves: thumb on the written note, little finger an octave above. It is the sound of violins and flutes together, the line suddenly twice as present.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'A bass line, single',
            tokens: '1/h 3/h | 4/h 5/h | 1/w',
          },
          instruction:
            'A bass line: D, F♯, G, A, and back to D. Single notes first, so your hand learns the shape.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'The bass line in octaves',
            tokens: '1/h 3/h | 4/h 5/h | 1/w',
            double: 'down',
          },
          instruction:
            'Now doubled an octave below, like cellos with basses underneath. This is how film scores get that floor-shaking low end.',
        },
      ],
    },
    {
      id: '5.5',
      act: 5,
      kind: 'learn',
      title: 'Bass lines that move',
      minutes: 15,
      concepts: ['progression.I/1-IV/4-V/5-I/1'],
      home: 'C',
      apply: ['G', 'Dm'],
      reads: 10,
      intro: [
        'The bass doesn’t have to play roots. Using inversions, a bass line can walk by step from chord to chord, which makes a progression sound smooth and purposeful. And holding one bass note under changing chords, a pedal, builds tension.',
        'Play each one with both hands: the bass in your left, the chords in your right. Listen to the bass line on its own as you play; it is a melody too.',
      ],
      items: [
        {
          spec: { kind: 'progression', key: 'C', numerals: ['I/1', 'IV/4', 'V/5', 'I/1'] },
          instruction: 'Roots in the bass: C, F, G, C. Solid, but the bass jumps around.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'A walking bass',
            tokens: '1/q 2/q 3/q 5/q | 4/q 3/q 2/q 7_/q | 1/w',
          },
          instruction:
            'A bass line alone, walking in quarter notes: up the scale, down again, and home through the leading note B.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I/1', 'V/7', 'vi/6', 'V/5'] },
          instruction:
            'In G, a bass that falls by step: G, F♯, E, D, under G, D/F♯, Em and D. The D/F♯ is what lets the bass step down.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: ['i/1', '♭VII/7', '♭VI/6', 'V/5'] },
          instruction:
            'The lament bass in D minor: D, C, B♭, A, falling under Dm, C, B♭ and A. One of the oldest sounds of sorrow in music.',
        },
        {
          spec: { kind: 'progression', key: 'G', numerals: ['I/1', 'IV/1', 'V/1', 'I/1'] },
          instruction:
            'A pedal in G: G in the bass under every chord. Feel the tension in the middle and the release at the end.',
        },
      ],
    },
    {
      id: '5.6',
      act: 5,
      kind: 'drill',
      title: 'Ostinatos',
      minutes: 14,
      concepts: ['melody.degrees'],
      home: 'Dm',
      apply: ['Cm'],
      reads: 12,
      intro: [
        'An ostinato is a short pattern repeated over and over, usually by strings playing short, bouncing notes. It is the engine of action and trailer music: the harmony changes above it, but the pattern keeps driving.',
        'The skill is steadiness. You will learn each pattern in wait mode, then play it at tempo with the chords underneath. Keep every note the same length and the same strength, like a machine, and let the click carry you.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'The ostinato, slowly',
            tokens: `${OSTINATO} | ${OSTINATO}`,
            chords: EPIC,
          },
          instruction:
            'The pattern: D D A, D D A. Two quick notes, then a longer one. Learn it in wait mode first.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'The ostinato at 72',
            tokens: `${OSTINATO} | ${OSTINATO} | ${OSTINATO} | ${OSTINATO}`,
            chords: EPIC,
          },
          mode: 'tempo',
          tempo: 72,
          instruction:
            'Now at 72 BPM over the epic loop. The chords change every bar, but the pattern never does: that contrast is the whole effect.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'A rolling ostinato at 72',
            tokens: `${ROLLING} | ${ROLLING}`,
            chords: ['i'],
          },
          mode: 'tempo',
          tempo: 72,
          instruction:
            'A rolling pattern in even eighth notes: D A D A F A D A. Keep your wrist loose and let the thumb anchor the hand on D.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Cm',
            title: 'The ostinato in C minor',
            tokens: `${OSTINATO} | ${OSTINATO} | ${OSTINATO} | ${OSTINATO}`,
            chords: EPIC,
          },
          mode: 'tempo',
          tempo: 76,
          instruction: 'The first pattern in C minor at 76: C C G. Same shape, a tone lower.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Cm',
            title: 'The rolling ostinato in C minor',
            tokens: `${ROLLING} | ${ROLLING}`,
            chords: ['i'],
          },
          mode: 'tempo',
          tempo: 80,
          instruction: 'The rolling pattern in C minor at 80: C G C G E♭ G C G. Even and steady.',
        },
      ],
    },
    {
      id: '5.7',
      act: 5,
      kind: 'learn',
      title: 'Brass chords',
      minutes: 14,
      concepts: ['chord.power'],
      home: 'Bb',
      apply: ['F'],
      theory: [DT.families, DT.spacing],
      intro: [
        'Brass sections love open sounds: bare fifths for power, and major chords spread wide so each horn has room to ring. Flat keys suit them, which is why so much brass writing sits in B♭ and F.',
        'You will play open fifths, then spread major chords, then progressions built from them. Use both hands for the spread chords: root and fifth in the left, the third above in the right.',
      ],
      items: [
        {
          spec: { kind: 'chords', roots: ['Bb'], qualities: ['power'], count: 3 },
          instruction:
            'B♭ and F together, an open fifth. No third, so no mood, just power. This is the low brass sound.',
        },
        {
          spec: { kind: 'chords', roots: ['F'], qualities: ['power'], count: 3 },
          instruction: 'The open fifth on F: F and C, the same bare shape a fifth higher.',
        },
        {
          spec: { kind: 'progression', key: 'Bb', numerals: ['I5', 'IV5', 'V5', 'I5'] },
          instruction:
            'B♭5, E♭5, F5, B♭5. Your hand keeps the same shape and moves as one piece, the way a trombone section moves together.',
        },
        {
          spec: { kind: 'chords', roots: ['Bb'], qualities: ['major'], count: 2, voicing: 'open' },
          instruction:
            'B♭ major spread for horns: B♭ and F in your left hand, D in your right. The gap at the bottom lets it sound noble rather than thick.',
        },
        {
          spec: { kind: 'chords', roots: ['F'], qualities: ['major'], count: 2, voicing: 'open' },
          instruction: 'F major spread the same way: F and C below, A above.',
        },
        {
          spec: { kind: 'progression', key: 'F', numerals: ['I', '♭VII', 'IV', 'I'] },
          instruction:
            'F, E♭, B♭, F: the heroic brass progression. The E♭ chord, borrowed from F minor, is what makes it sound like a fanfare.',
        },
      ],
    },
    {
      id: '5.8',
      act: 5,
      kind: 'drill',
      title: 'Shaping a phrase',
      minutes: 12,
      concepts: ['touch.shaping', 'touch.velocity'],
      home: 'C',
      apply: ['D'],
      reads: 1,
      theory: [DT.balance],
      intro: [
        'An orchestral library listens to how hard you press. A phrase played at one level sounds mechanical; one that grows and fades sounds alive. Shaping a phrase means deciding where it should swell and where it should fall away, and then doing it with your fingers.',
        'Each note now has a target strength, shown above the lane as Soft, Medium or Loud. Decide before each note how hard to play, and let the weight of your hand do it rather than jabbing.',
      ],
      items: [
        {
          spec: { kind: 'velocity', count: 6 },
          instruction:
            'A warm-up: single notes at the strength asked for. Soft, medium and loud should feel clearly different.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'A crescendo',
            tokens: '1/q 2/q 3/q 4/q | 5/q 6/q 7/q 1^/q',
            dynamics: ['p', 'p', 'mf', 'mf', 'mf', 'f', 'f', 'f'],
          },
          instruction:
            'Up the scale, getting louder: start softly and arrive strong on the top C. Spread the growth evenly.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'A diminuendo',
            tokens: '1^/q 7/q 6/q 5/q | 4/q 3/q 2/q 1/q',
            dynamics: ['f', 'f', 'mf', 'mf', 'mf', 'p', 'p', 'p'],
          },
          instruction:
            'Down the scale, fading away. Keep the last notes soft but still clear; fading isn’t disappearing.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'A swell',
            tokens: '1/q 2/q 3/q 5/q | 6/h 5/h | 4/q 3/q 2/q 1/q | 1/w',
            dynamics: ['p', 'p', 'mf', 'mf', 'f', 'f', 'mf', 'mf', 'p', 'p', 'p'],
          },
          instruction:
            'A phrase that rises to its peak in the second bar and falls away again. This is how a string line breathes.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'D',
            title: 'A crescendo in D',
            tokens: '1/q 2/q 3/q 4/q | 5/q 6/q 7/q 1^/q',
            dynamics: ['p', 'p', 'mf', 'mf', 'mf', 'f', 'f', 'f'],
          },
          instruction: 'The crescendo in D. Same shape, now with F♯ and C♯.',
        },
      ],
    },
    {
      id: '5.9',
      act: 5,
      kind: 'create',
      title: 'Building a cue',
      minutes: 20,
      concepts: ['create.theme'],
      home: 'Dm',
      theory: [DT.pianoSketch],
      intro: [
        'This is how you will work in your own sessions: build a cue one part at a time, at tempo, each part on top of the last. First the bass, then the harmony, then your own melody, and finally a counter-line above it.',
        'The bass and harmony are given. The melody and the counter-line are yours: Keyline only checks that they stay in D minor and land on the chords, not whether you like them. When you are done, save the take as a MIDI file and drag it into your DAW.',
      ],
      items: [
        {
          spec: { kind: 'melody', key: 'Dm', title: 'Bass', tokens: '1/w | 6_/w | 3_/w | 7_/w' },
          mode: 'tempo',
          tempo: 76,
          instruction: 'The bass, at 76 BPM: D, B♭, F, C, a whole bar each. The roots of the epic loop.',
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: EPIC },
          mode: 'tempo',
          tempo: 76,
          ghostsFrom: [0],
          instruction: 'The harmony over your bass: Dm, B♭, F, C, voice-led, at tempo.',
        },
        {
          spec: { kind: 'create', key: 'Dm', brief: 'theme', numerals: EPIC, tempo: 76 },
          mode: 'tempo',
          tempo: 76,
          ghostsFrom: [0, 1],
          instruction:
            'Your melody over the bass and harmony. Start each bar on a chord note, and end on D. Simple is good; a theme that could be sung is better than a busy one.',
        },
        {
          spec: { kind: 'create', key: 'Dm', brief: 'improvise', numerals: EPIC, tempo: 76 },
          mode: 'tempo',
          tempo: 76,
          ghostsFrom: [0, 1],
          instruction:
            'A counter-line, high above: long notes, one or two per bar, landing on a chord note each time the chord changes. It should move when your melody holds, and hold when it moves.',
        },
      ],
    },
    {
      id: '5.C',
      act: 5,
      kind: 'cue',
      title: 'Main Titles',
      minutes: 25,
      concepts: ['melody.degrees'],
      home: 'Dm',
      tempo: 84,
      cueAtTempo: true,
      theory: [DT.scoreOrder],
      intro: [
        'Black screen. A low note. Then the strings start driving, the horns enter with the theme, and the title of the film rises out of the dark. This is the main titles, and you are scoring it.',
        'Five passes in D minor over the epic loop, every one at 84 BPM, just as you would record them in a session: the low strings, the string chords, the ostinato, the horn theme and a high counter-line. Each pass plays back under the next. Take a breath before each count-in; by the last pass you will be hearing a full orchestra that you played yourself.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Pass 1 · Low strings',
            tokens: '1/w | 6_/w | 3_/w | 7_/w',
          },
          instruction: 'Pass 1, the low strings: D, B♭, F, C. Hold each note for the whole bar.',
          pass: { name: 'Low strings', instrument: 'Celli and basses · roots' },
        },
        {
          spec: { kind: 'progression', key: 'Dm', numerals: EPIC },
          instruction: 'Pass 2, the string chords over your bass: Dm, B♭, F, C, voice-led, a bar each.',
          pass: { name: 'String chords', instrument: 'Violas and violins · sustained' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Pass 3 · Ostinato',
            tokens: `${OSTINATO} | ${OSTINATO} | ${OSTINATO} | ${OSTINATO}`,
          },
          instruction:
            'Pass 3, the ostinato: D D A, again and again. It never changes while the chords move; keep it even and let it drive.',
          pass: { name: 'Ostinato', instrument: 'Strings · spiccato' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Pass 4 · Horn theme',
            tokens: '5/h 3/q 1/q | 6/h 1^/h | 5/h 3/h | 4/q 3/q 2/h',
          },
          instruction:
            'Pass 4, the horn theme: A F D, B♭ D, A F, G F E. Broad and heroic, every note given its full length. It ends on E, leaving the music open for what comes next.',
          pass: { name: 'Horn theme', instrument: 'French horns · broad' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'Dm',
            title: 'Pass 5 · Counter-line',
            tokens: '3^/w | 1^/w | 3^/w | 2^/w',
          },
          instruction:
            'Pass 5, the counter-line high above everything: F, D, F, E, one long note per bar. It is the last layer, and the one that makes the whole cue shine.',
          pass: { name: 'Counter-line', instrument: 'Violins · high' },
        },
      ],
    },
  ],
}

export { pitch }
