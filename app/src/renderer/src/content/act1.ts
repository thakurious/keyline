import type { Act } from './types'

export const PROLOGUE: Act = {
  id: 0,
  title: 'The Studio',
  framing:
    'Every composer starts by setting up the room. Before the first lesson, Keyline needs to know your keyboard, and how your setup handles time.',
  missions: [
    {
      id: 'P.1',
      act: 0,
      kind: 'setup',
      title: 'Measure your keyboard',
      minutes: 1,
      concepts: [],
      intro: [
        'Press the lowest key on your keyboard, then the highest. Everything in the course sizes itself from this, so no exercise ever asks for a key you don’t have.',
      ],
      items: [],
      setup: { route: '/setup/calibrate', done: 'calibrated' },
    },
    {
      id: 'P.2',
      act: 0,
      kind: 'setup',
      title: 'Check your timing',
      minutes: 1,
      concepts: [],
      intro: [
        'Play along with twelve clicks so Keyline can measure the small delay on your setup. Timing grades will allow for it. You can do this now or any time later from Settings.',
      ],
      items: [],
      setup: { route: '/settings', done: 'timing' },
      optional: true,
    },
  ],
}

export const ACT_1: Act = {
  id: 1,
  title: 'The Sketchbook',
  framing:
    'Every score starts as a few notes in a sketchbook. Before you write anything, you need to know your way around the instrument and be able to put a note exactly where you mean it.',
  missions: [
    {
      id: '1.1',
      act: 1,
      kind: 'learn',
      title: 'Finding your way around',
      minutes: 8,
      concepts: ['geo.findNotes'],
      reads: 1,
      intro: [
        'Before you can play anything you mean to, you need to be able to find any note without hunting for it. The trick is the black keys. They come in groups of two and groups of three, and every white key has a fixed place next to them.',
        'C always sits just to the left of a group of two black keys. F always sits just to the left of a group of three. Once you see the keyboard that way, every other note is a step or two from a landmark. In this mission you will find notes by name. Any octave counts, and there is no clock: look, decide, then press.',
      ],
      items: [
        {
          spec: { kind: 'findNotes', names: ['C', 'F'], count: 8 },
          instruction:
            'Start with the two landmarks. For C, find a pair of black keys and go one white key to their left. For F, do the same with a group of three.',
        },
        {
          spec: { kind: 'findNotes', names: ['C', 'D', 'E', 'F', 'G', 'A', 'B'], count: 12 },
          instruction:
            'Now all the white keys. Find the nearest landmark first, then count along. D sits between the two black keys, and G and A sit inside the group of three.',
        },
        {
          spec: { kind: 'findNotes', count: 12 },
          instruction:
            'Black keys too. A sharp is the key just to the right, a flat the key just to the left, so C♯ and D♭ are the same key with two names.',
        },
      ],
    },
    {
      id: '1.2',
      act: 1,
      kind: 'learn',
      title: 'Five fingers, one position',
      minutes: 10,
      concepts: ['fivefinger'],
      home: 'C',
      apply: ['G'],
      reads: 1,
      intro: [
        'Pianists number their fingers from 1 to 5, starting with the thumb. Those numbers appear on the falling notes and the keys, and they are worth learning, because good fingering is what lets you play a line without looking down.',
        'Rest your right hand over C, D, E, F and G, one finger per key, thumb on C. Keep your fingers curved, as if you were holding a ball, and let them sit lightly on the keys. Most of the melodies you will play in the early missions fit inside this one position.',
      ],
      items: [
        {
          spec: { kind: 'legato', key: 'C', degrees: [1, 2, 3, 4, 5, 4, 3, 2, 1], joined: false },
          instruction:
            'Up and down the five keys, one finger each. Keep your hand still and let only the fingers move.',
        },
        {
          spec: { kind: 'legato', key: 'C', degrees: [1, 3, 5, 3, 1, 2, 4, 2, 1], joined: false },
          instruction:
            'Now skipping notes. Your hand stays exactly where it is; the fingers do the work. If you find yourself looking down, slow right down.',
        },
        {
          spec: { kind: 'legato', key: 'G', degrees: [1, 2, 3, 4, 5, 4, 3, 2, 1], joined: false },
          instruction: 'The same shape, moved up to G. Thumb on G, little finger on D. Nothing else changes.',
        },
      ],
    },
    {
      id: '1.3',
      act: 1,
      kind: 'drill',
      title: 'Soft, medium, loud',
      minutes: 8,
      concepts: ['touch.velocity'],
      reads: 1,
      intro: [
        'Orchestral sample libraries record every note at several strengths, and how hard you strike a key decides which recording you hear. A soft note isn’t just quieter; it is a different, gentler sound. That makes control of velocity one of the most useful skills a producer can have.',
        'In this mission you will play one note at the strength you are asked for. Before each press, decide how loud you want it, then let the weight of your finger do the work rather than pushing.',
      ],
      items: [
        {
          spec: { kind: 'velocity', bands: ['soft', 'loud'], count: 8 },
          instruction:
            'Only two levels to begin with: soft and loud. For soft, start with your finger resting on the key and press gently. For loud, let the finger drop from a little height.',
        },
        {
          spec: { kind: 'velocity', count: 9 },
          instruction:
            'Now the middle level too. Medium is the hardest one to hit, because it sits between two feelings.',
        },
        {
          spec: { kind: 'velocity', note: 'G', count: 9 },
          instruction:
            'The same on a different finger. Each finger has its own natural weight, so this one will feel a little different.',
        },
      ],
    },
    {
      id: '1.4',
      act: 1,
      kind: 'learn',
      title: 'Notes that join up',
      minutes: 10,
      concepts: ['touch.legato'],
      home: 'C',
      apply: ['G'],
      reads: 1,
      intro: [
        'Legato string and woodwind patches listen for one thing: whether the next note starts before the previous one has ended. If it does, they play a smooth connecting transition. If there is a gap, you hear a fresh note with a new attack, and the line falls apart.',
        'So joining notes isn’t a matter of style here; it decides which sound you get. In this mission, keep each key down until the next one is already sounding, then let the old one go.',
      ],
      items: [
        {
          spec: { kind: 'legato', key: 'C', degrees: [1, 2, 3, 2, 1] },
          instruction:
            'Slowly. Press the next key, and only then lift the finger before it. For a moment both keys are down. That overlap is the whole skill.',
        },
        {
          spec: { kind: 'legato', key: 'C' },
          instruction: 'Up to G and back down, every note joined to the next.',
        },
        {
          spec: { kind: 'legato', key: 'G' },
          instruction: 'The same line from G. Listen for an unbroken sound, as if one player were bowing it.',
        },
      ],
    },
    {
      id: '1.5',
      act: 1,
      kind: 'drill',
      title: 'Holding on and letting go',
      minutes: 10,
      concepts: ['rhythm.pulse'],
      reads: 12,
      allowTempo: true,
      intro: [
        'In a DAW, a note is a bar in the piano roll: where it starts matters, and so does where it ends. A note held too short leaves a hole in a string line; held too long, it smears into the next chord.',
        'This mission runs in tempo mode with a click. Start each note with the click and let it go when the next one is due. Your measured timing offset from the Prologue is taken into account.',
      ],
      items: [
        {
          spec: { kind: 'rhythm', note: 'C', pattern: [1, 1, 1, 1], repeat: 2 },
          instruction: 'Four even beats to a bar. One note on each click, each held right up to the next.',
          mode: 'tempo',
          tempo: 72,
        },
        {
          spec: { kind: 'rhythm', note: 'C', pattern: [2, 2], repeat: 3 },
          instruction: 'Half notes: each one lasts two clicks. Keep the key down through the second click.',
          mode: 'tempo',
          tempo: 72,
        },
        {
          spec: { kind: 'rhythm', note: 'G', pattern: [1, 1, 2], repeat: 3 },
          instruction: 'Short, short, long. Count the long one in your head: one, two.',
          mode: 'tempo',
          tempo: 76,
        },
        {
          spec: { kind: 'rhythm', note: 'C', pattern: [4], repeat: 3 },
          instruction: 'Whole notes, four clicks each. The skill here is patience: don’t let go early.',
          mode: 'tempo',
          tempo: 80,
        },
      ],
    },
    {
      id: '1.6',
      act: 1,
      kind: 'learn',
      title: 'The major scale',
      minutes: 14,
      concepts: ['scale.major'],
      home: 'C',
      apply: ['G', 'F'],
      reads: 4,
      intro: [
        'A scale has more notes than you have fingers, so somewhere the hand has to move. The answer is the thumb tuck: after the third finger, the thumb passes underneath and lands on the next note, and the hand moves along with it.',
        'In C major that happens on F: thumb on C, fingers 2 and 3 on D and E, then the thumb tucks under to F and you carry on with 2, 3, 4, 5. Keep the tuck smooth and the wrist level, so the scale sounds like one line rather than two halves.',
      ],
      items: [
        {
          spec: { kind: 'scale', key: 'C' },
          instruction:
            'C major, going up. Follow the finger numbers. When you reach E with finger 3, slide your thumb under to F without lifting your hand.',
        },
        {
          spec: { kind: 'scale', key: 'C', direction: 'updown' },
          instruction:
            'Up and back down. Coming down, finger 3 crosses over the thumb onto E. It is the same movement in reverse.',
        },
        {
          spec: { kind: 'scale', key: 'C', hand: 'left' },
          instruction:
            'Now the left hand. It starts on the little finger and the crossing happens in a different place: finger 3 crosses over the thumb onto A.',
        },
        {
          spec: { kind: 'scale', key: 'G' },
          instruction:
            'G major has one black key, F♯, and it falls under finger 4. The fingering is the same as C, so your hand already knows it.',
        },
        {
          spec: { kind: 'scale', key: 'F' },
          instruction:
            'F major is different. The thumb can’t take B♭ because it is a black key, so you play four fingers before the tuck: 1 2 3 4, then the thumb on C.',
        },
      ],
    },
    {
      id: '1.7',
      act: 1,
      kind: 'learn',
      title: 'The natural minor',
      minutes: 12,
      concepts: ['scale.naturalMinor'],
      home: 'Am',
      apply: ['Em', 'Dm'],
      reads: 5,
      intro: [
        'A minor uses exactly the same white keys as C major. The only thing that changes is which note feels like home. Start and end on A instead of C, and the same seven notes suddenly sound darker and more inward.',
        'That is worth noticing as a producer: mood isn’t only about which notes you use, it is about which note the music keeps coming back to.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'C',
            tokens: '1/q 2/q 3/q 4/q 5/h 3/q 1/h',
            title: 'A little phrase in C major',
          },
          instruction: 'First, a short phrase in C major. Notice how settled it sounds when it lands on C.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'Am',
            tokens: '1/q 2/q 3/q 4/q 5/h 3/q 1/h',
            title: 'The same phrase in A minor',
          },
          instruction:
            'The same shape starting on A. Every note is still a white key, yet the mood has turned. Listen for the difference.',
        },
        {
          spec: { kind: 'scale', key: 'Am', direction: 'updown' },
          instruction:
            'The A natural minor scale, up and down. The fingering is the same as C major: tuck after finger 3.',
        },
        {
          spec: { kind: 'scale', key: 'Em' },
          instruction: 'E minor has one black key, F♯, under finger 2. Same fingering again.',
        },
        {
          spec: { kind: 'scale', key: 'Dm' },
          instruction: 'D minor has B♭, which falls under finger 3. Still the same fingering pattern.',
        },
      ],
    },
    {
      id: '1.8',
      act: 1,
      kind: 'ear',
      title: 'Steps and leaps',
      minutes: 12,
      concepts: ['interval', 'ear.echo'],
      home: 'C',
      apply: ['Am'],
      reads: 3,
      intro: [
        'Every melody is built from two kinds of movement: steps, to the very next note, and leaps, which skip over notes. Learning to hear how big a leap is lets you find a tune you hear in your head without trying every key.',
        'First you will play a few distances and listen to their colour. Then you will hear short phrases and play them back. Nothing is shown on the lane for those; trust your ears.',
      ],
      items: [
        {
          spec: { kind: 'interval', intervals: ['M2', 'M3', 'P5', 'P8'], root: 'C', count: 6 },
          instruction:
            'Play the first note, then the second. Listen to each distance: a step sounds like moving along, a fifth sounds open and strong, an octave sounds like the same note higher up.',
        },
        {
          spec: { kind: 'interval', intervals: ['M2', 'm3', 'M3', 'P5', 'P8'], count: 8 },
          instruction:
            'The same distances from different starting notes. The sound of each distance stays the same wherever it starts.',
        },
        {
          spec: { kind: 'echo', key: 'C', length: 3 },
          instruction:
            'Listen to the phrase, then play it back. It starts on C, E or G. Press the speaker button as often as you like.',
        },
        {
          spec: { kind: 'echo', key: 'C', length: 4 },
          instruction: 'Four notes now, mostly steps with the occasional small leap.',
        },
        {
          spec: { kind: 'echo', key: 'Am', length: 3 },
          instruction: 'The same in A minor. The phrase starts on A, C or E.',
        },
      ],
    },
    {
      id: '1.9',
      act: 1,
      kind: 'learn',
      title: 'Melodies from the scale',
      minutes: 12,
      concepts: ['melody.degrees'],
      home: 'C',
      apply: ['G'],
      reads: 4,
      intro: [
        'Melodies are scales with a sense of direction. Most of the tunes people remember move mostly by step, with a leap here and there for emphasis. Playing a few of them is the best way to feel how a line rises, rests and comes home.',
        'Both tunes in this mission are centuries old and free for anyone to use. They fit inside the five-finger position, so keep your hand still and let the fingers find the notes.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'Ode to Joy (Beethoven)',
            tokens: '3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q | 1/q 1/q 2/q 3/q | 3/q. 2/e 2/h',
          },
          instruction:
            'Ode to Joy, thumb on C. It moves almost entirely by step. Notice the long note at the end of the phrase.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'Frère Jacques (traditional)',
            tokens: '1/q 2/q 3/q 1/q | 1/q 2/q 3/q 1/q | 3/q 4/q 5/h | 3/q 4/q 5/h',
          },
          instruction:
            'Frère Jacques. Each idea is played twice: listen for how repetition makes a tune easy to remember.',
        },
        {
          spec: {
            kind: 'melody',
            key: 'G',
            title: 'Ode to Joy in G',
            tokens: '3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q | 1/q 1/q 2/q 3/q | 3/q. 2/e 2/h',
          },
          instruction: 'Ode to Joy again, now in G with your thumb on G. Same fingers, same shape, new key.',
        },
      ],
    },
    {
      id: '1.C',
      act: 1,
      kind: 'cue',
      title: 'Title Card',
      minutes: 15,
      concepts: ['melody.degrees'],
      home: 'C',
      tempo: 72,
      intro: [
        'Your first Cue. A film opens on a quiet title card, and the music has to set the scene in a few bars: a steady bass underneath, a simple theme on top.',
        'You will record it the way an orchestral cue is built, one part at a time. First the low strings hold the roots. Then the theme goes on top, and you will hear your bass line playing back underneath you as you play it. To finish, you play the theme once more at 72 BPM over everything, the way you would record the final take in a session.',
      ],
      items: [
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'Pass 1 · Low strings',
            tokens: '1/w | 4_/w | 5_/w | 1/w',
          },
          instruction:
            'Pass 1, the low strings. Four long notes, each held for a whole bar: C, then F and G below it, then C again. Hold each one right up to the next.',
          pass: { name: 'Low strings', instrument: 'Celli and basses · roots' },
        },
        {
          spec: {
            kind: 'melody',
            key: 'C',
            title: 'Pass 2 · Theme',
            tokens: '5/q 3/q 4/q 5/q | 6/h 5/h | 4/q 3/q 2/q 3/q | 1/w',
          },
          instruction:
            'Pass 2, the theme. Your low strings play back underneath you as you go, so listen to how each note of the theme sits over the bass. Play it with a gentle, singing touch, and join the notes so it sounds like one breath.',
          pass: { name: 'Theme', instrument: 'Violins · legato' },
        },
      ],
    },
  ],
}
