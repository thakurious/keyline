import type { FigureSpec } from './theory/types'

/**
 * The Mood Codex (docs/01 §4 Track 4, docs/03 §9.9): the colours composers reach for, what each one does to a
 * listener, and a figure to hear and play. Entries open as the player learns the concept behind them.
 */

export type CodexKind = 'modes' | 'chords' | 'moves' | 'progressions'

export const MOODS = [
  'Wonder',
  'Hopeful',
  'Epic',
  'Triumphant',
  'Wistful',
  'Tense',
  'Mysterious',
  'Dark',
] as const
export type Mood = (typeof MOODS)[number]

export interface CodexEntry {
  id: string
  /** The formula, as numerals or a short label: "i – ♭VI – ♭III – ♭VII". */
  formula: string
  kind: CodexKind
  name: string
  moods: Mood[]
  /** One line on the feeling, shown in italics. */
  feeling: string
  /** What it does and why it works, paragraph by paragraph (inline Markdown). */
  about: string[]
  /** Where film music uses it. */
  film: string
  /** What to play and what to listen for. */
  play: string
  figure: FigureSpec
  caption: string
  /** Which step of the figure the small card keyboard shows (default: the last). */
  cardStep?: number
  /** Symbols and words shown as explaining terms. */
  terms: string[]
  /** The Deep Theory chapter behind it, and why that chapter, when it isn't obvious. */
  chapter: string
  chapterNote?: string
  /**
   * What opens the entry. Any one is enough: a skill played cleanly once (bronze) in any key, a mission completed,
   * or a chapter read.
   */
  unlock: { skills: string[]; missions?: string[]; chapters: string[] }
  /** The Practice drill behind "Practise this": a progression from Practice's list, in these keys. */
  drill: { progression: string; keys: string[] }
}

export const CODEX: CodexEntry[] = [
  {
    id: 'lydian',
    formula: 'I – II',
    kind: 'modes',
    name: 'The Lydian lift',
    moods: ['Wonder', 'Hopeful'],
    feeling: 'Wonder, floating, the first moment of flight.',
    about: [
      'Lydian is the major scale with one note changed: the fourth is raised by a half step. In C that means F♯ instead of F. The quickest way to hear it is to play C major and then D major, while still thinking of C as home.',
      'That D major chord carries the F♯. Because it is a major chord a whole step above home, it doesn’t pull you back the way a dominant does; it lifts. Nothing in Lydian strongly wants to resolve, and that is why it seems to float.',
    ],
    film: 'Composers reach for Lydian for flight, magic and the first sight of something wondrous: a ship lifting off, a castle appearing through the clouds, a sky full of lanterns. It keeps the brightness of major but loosens the feeling of being tied to the ground.',
    play: 'Hold C major (C, E, G), then move to D major (D, F♯, A) and back again, slowly. Every finger moves up by a step. Listen for the F♯ in particular: it is the note that makes the scene glow, and when you go back to C it sounds almost like coming down to earth.',
    figure: { progression: 'I-II', key: 'C' },
    caption: 'The F♯ in the D major chord is the raised fourth of C. That one note is the Lydian colour.',
    terms: ['Mode', 'I', 'II'],
    chapter: 'dt.v1-03.23.01',
    unlock: { skills: ['scale.lydian', 'progression.I-II'], chapters: ['dt.v1-03.23.01'] },
    drill: { progression: 'I-II', keys: ['C', 'G', 'F'] },
  },
  {
    id: 'dorian',
    formula: 'i – IV',
    kind: 'modes',
    name: 'The Dorian lift',
    moods: ['Hopeful', 'Wistful'],
    feeling: 'Hopeful, but with your feet on the ground.',
    about: [
      'Dorian is the natural minor scale with its sixth note raised. In D minor the sixth is B♭; in D Dorian it is B. You hear the difference most clearly in the IV chord: in D minor that chord would be G minor, but in Dorian it becomes G major.',
      'So the music stays minor, sad and serious, and then the IV chord opens a window. That mix of a minor home with one bright chord is what makes Dorian sound hopeful rather than simply happy.',
    ],
    film: 'You hear Dorian in folk and Celtic-flavoured scores, on journeys and quests, and under characters who are sad but not beaten. The old English folk song Scarborough Fair is in Dorian, which is a good way to remember its sound.',
    play: 'Play D minor (D, F, A), then G major (D, G, B), keeping the D under your thumb. The F steps up to G and the A steps up to B. Go back and forth and listen to the B: it is the raised sixth, and it is where the light comes in.',
    figure: { progression: 'i-IV', key: 'Dm' },
    caption: 'In D minor the IV chord would be G minor. Dorian’s raised sixth, B, makes it major.',
    terms: ['Mode', 'i', 'IV'],
    chapter: 'dt.v1-03.23.04',
    unlock: { skills: ['scale.dorian', 'progression.i-IV'], chapters: ['dt.v1-03.23.04'] },
    drill: { progression: 'i-IV', keys: ['Dm', 'Am', 'Em'] },
  },
  {
    id: 'phrygian',
    formula: 'i – ♭II',
    kind: 'modes',
    name: 'The Phrygian step',
    moods: ['Tense', 'Dark', 'Mysterious'],
    feeling: 'Threat, heat, something ancient in the desert.',
    about: [
      'Phrygian is the natural minor scale with its second note lowered. In E that means F instead of F♯, a note only a half step above home. Build a major chord on that F and you have ♭II, a chord that sits right on top of the tonic and leans down onto it.',
      'Because the step between the two chords is so small, the music never seems to go anywhere. It circles, and the half step rubs. That is where the menace comes from.',
    ],
    film: 'Phrygian is the sound of threat and heat: deserts, ancient empires, an army on the horizon, the slow approach of something dangerous. It is also the dark colour at the heart of flamenco.',
    play: 'Play E minor (E, G, B), then F major (F, A, C) right above it, and back again. Every note moves by a step. Keep it slow and play it low on your keyboard if you can; the half step from F down to E is most menacing when nothing hurries it.',
    figure: { progression: 'i-bII', key: 'Em' },
    caption: 'F major sits a half step above E minor. That half step is the whole effect.',
    terms: ['Mode', 'i', '♭II'],
    chapter: 'dt.v1-03.23.06',
    unlock: { skills: ['scale.phrygian', 'progression.i-bII'], chapters: ['dt.v1-03.23.06'] },
    drill: { progression: 'i-bII', keys: ['Em', 'Am', 'Dm'] },
  },
  {
    id: 'mixolydian',
    formula: 'I – ♭VII – IV – I',
    kind: 'modes',
    name: 'Mixolydian heroism',
    moods: ['Triumphant', 'Epic'],
    feeling: 'Striding forward, sure of the way.',
    about: [
      'Mixolydian is the major scale with its seventh note lowered: in C, B♭ instead of B. Without the B there is no leading note tugging up to C, so the music stops sounding as if it is asking to go home. It sounds as if it is already striding out.',
      'The chord that carries the colour is ♭VII, B♭ major in C. Going from B♭ to F to C brings you home without the usual V chord, so the arrival feels bold rather than tidy.',
    ],
    film: 'Mixolydian gives adventure and heroism a folk or rock swagger: riders on a ridge, a crew setting out, a victory that feels earned rather than polite.',
    play: 'Play C, then B♭, then F, then C again. Listen to the B♭ chord: it is where you would normally expect G, and it makes the whole phrase sound open-air. Notice that your hand barely moves between B♭ and F if you keep the shared F where it is.',
    figure: { progression: 'I-bVII-IV-I', key: 'C' },
    caption: 'B♭ major stands in for the usual V chord, so there is no leading note pulling home.',
    cardStep: 1,
    terms: ['Mode', '♭VII', 'Leading tone'],
    chapter: 'dt.v1-03.23.03',
    unlock: { skills: ['scale.mixolydian', 'progression.I-bVII-IV-I'], chapters: ['dt.v1-03.23.03'] },
    drill: { progression: 'I-bVII-IV-I', keys: ['C', 'G', 'F'] },
  },
  {
    id: 'borrowed-iv',
    formula: 'I – iv – I',
    kind: 'chords',
    name: 'The borrowed four',
    moods: ['Wistful'],
    feeling: 'Bittersweet, looking back at something lost.',
    about: [
      'In C major the IV chord is F major: F, A and C. Borrow it from C minor instead and the A drops to A♭, which turns it into F minor. Only one note has changed, but that A♭ casts a shadow over a key that was sunny a moment ago.',
      'When you go back to C, the A♭ sinks a half step onto G. That tiny fall is the sigh you hear in so many endings.',
    ],
    film: 'Nostalgia, loss, a last look back before leaving: the borrowed iv turns up in emotional climaxes and end credits all the time, and in a great many songs about home.',
    play: 'Play C major, then F major, then back to C, so you know the plain version. Now play it again, but on the F chord press A♭ instead of A. Listen to the moment you return to C: the A♭ falls to G and the F falls to E, and the chord seems to exhale.',
    figure: { progression: 'I-iv-I', key: 'C' },
    caption: 'F minor is F major with the A lowered to A♭, a note borrowed from C minor.',
    cardStep: 1,
    terms: ['Borrowed chord', 'iv', 'IV'],
    chapter: 'dt.v1-05.11',
    unlock: { skills: ['progression.I-iv-I'], chapters: ['dt.v1-05.11'] },
    drill: { progression: 'I-iv-I', keys: ['C', 'G', 'F'] },
  },
  {
    id: 'heroic-lift',
    formula: '♭VI – ♭VII – I',
    kind: 'progressions',
    name: 'The heroic lift',
    moods: ['Triumphant', 'Epic'],
    feeling: 'The hero arrives, and the sun comes up behind them.',
    about: [
      'Both A♭ major and B♭ major are borrowed into C major from C minor. Their roots climb A♭, B♭, C, a staircase of whole steps, and every chord on the way is major, so you get the surprise of the borrowed chords without any of their sadness.',
      'There is no leading note in it either: B♭ is a whole step below C, not a half step. So the arrival isn’t a neat click into place. It feels broad, like arriving somewhere rather than being pulled there.',
    ],
    film: 'This is the sound of the final victory, the fleet appearing over the horizon and the hero standing up again. It closes a huge number of film and game scores, because it is triumphant without being corny.',
    play: 'Play C, then A♭, B♭ and C. Feel the bottom note of each chord climb by a whole step, and listen to how the last C sounds bigger than the first one did, even though it is the same chord.',
    figure: { progression: 'I-bVI-bVII-I', key: 'C' },
    caption: 'A♭ and B♭ are both borrowed from C minor. Their roots climb by whole steps to C.',
    cardStep: 2,
    terms: ['Borrowed chord', '♭VI', '♭VII'],
    chapter: 'dt.v1-09.06',
    unlock: { skills: ['progression.I-bVI-bVII-I'], chapters: ['dt.v1-09.06', 'dt.v1-05.11'] },
    drill: { progression: 'I-bVI-bVII-I', keys: ['C', 'G', 'F'] },
  },
  {
    id: 'wide-shot',
    formula: 'I – ♭VI',
    kind: 'moves',
    name: 'The sudden wide shot',
    moods: ['Wonder', 'Epic'],
    feeling: 'Awe, wonder, a change of scene you didn’t see coming.',
    about: [
      'Play C major, then A♭ major. Only one note is shared between the two chords, the C, and the other two notes slide by a half step each. Your ear expects the music to stay in the key, and suddenly it is somewhere else. Yet it doesn’t sound wrong, because that shared C holds the two chords together.',
      'Two major chords whose roots are a third apart like this are called chromatic mediants. That mix of surprise and smoothness is why they have become the signature sound of film music.',
    ],
    film: 'Film composers use this move when the camera pulls back to reveal something enormous: a city, a mountain range, a creature far bigger than anyone thought.',
    play: 'Hold the C with your thumb the whole time. Let the E fall a half step to E♭ and the G rise a half step to A♭. You will feel how little your hand has to do for such a big change of colour.',
    figure: { progression: 'I-bVI', key: 'C' },
    caption: 'The C stays where it is. E falls to E♭, and G rises to A♭.',
    terms: ['Chromatic mediant', '♭VI'],
    chapter: 'dt.v1-05.11',
    chapterNote:
      'Deep Theory has no chapter on chromatic mediants yet. ♭VI is a chord borrowed from the minor, so Modal Interchange is the closest.',
    unlock: { skills: ['progression.I-bVI'], chapters: ['dt.v1-05.11'] },
    drill: { progression: 'I-bVI', keys: ['C', 'G', 'F'] },
  },
  {
    id: 'bright-surprise',
    formula: 'I – III',
    kind: 'moves',
    name: 'The bright surprise',
    moods: ['Wonder', 'Mysterious'],
    feeling: 'A light switching on from somewhere unexpected.',
    about: [
      'This is the other chromatic mediant: C major to E major. In C the chord on E would normally be E minor, so the G♯ in E major is a note from outside the key. Again only one note is shared, the E, and the others move by a half step.',
      'Where I to ♭VI darkens and widens, I to III brightens. The music seems to step through a door into somewhere stranger and more luminous.',
    ],
    film: 'Magic, the supernatural, a door opening onto another world. Chains of major chords whose roots are a third apart are a hallmark of fantasy scoring.',
    play: 'Play C major, then E major. Keep the E where it is, let the G rise a half step to G♯, and let the C fall a half step to B. Listen to the G♯: it is the note your ear didn’t expect, and it is what makes the change feel magical.',
    figure: { progression: 'I-III', key: 'C' },
    caption: 'E stays. G rises to G♯, and C falls to B.',
    terms: ['Chromatic mediant', 'III'],
    chapter: 'dt.v1-03.02',
    chapterNote:
      'Deep Theory has no chapter on chromatic mediants yet. Scale Degrees explains where the name “mediant” comes from.',
    unlock: { skills: ['progression.I-III'], chapters: [] },
    drill: { progression: 'I-III', keys: ['C', 'G', 'F'] },
  },
  {
    id: 'epic-loop',
    formula: 'i – ♭VI – ♭III – ♭VII',
    kind: 'progressions',
    name: 'The epic minor loop',
    moods: ['Epic', 'Dark'],
    feeling: 'Determined and heroic, with sadness underneath.',
    about: [
      'In A minor these four chords are A minor, F, C and G, all from the key itself. What makes the loop special is what it leaves out: it never goes to the major V chord, so it never quite resolves. G leans towards A minor without pulling hard, and the loop simply starts again.',
      'Three of the four chords are major, which gives it strength. The minor home underneath keeps it serious.',
    ],
    film: 'Use it when a battle is building, for a long march, or for the last minute of a trailer. It can repeat for minutes without ever sounding finished, which is exactly what a build needs.',
    play: 'Play A minor, F, C and G, then go round again. Move each chord to the nearest notes of the next rather than jumping. Listen at the end of each round: G doesn’t demand to go home, it just leans, and that is what keeps the loop rolling.',
    figure: { progression: 'i-bVI-bIII-bVII', key: 'Am' },
    caption: 'Four chords, no major V, so the loop never quite comes to rest.',
    cardStep: 0,
    terms: ['i', '♭VI', '♭III', '♭VII'],
    chapter: 'dt.v1-05.19',
    unlock: { skills: ['progression.i-bVI-bIII-bVII'], missions: ['2.9'], chapters: ['dt.v1-05.19'] },
    drill: { progression: 'i-bVI-bIII-bVII', keys: ['Am', 'Dm', 'Em'] },
  },
  {
    id: 'andalusian',
    formula: 'i – ♭VII – ♭VI – V',
    kind: 'progressions',
    name: 'The Andalusian descent',
    moods: ['Dark', 'Tense', 'Wistful'],
    feeling: 'Fate, and a slow walk towards something you can’t avoid.',
    about: [
      'The bass walks down step by step, A, G, F, E, and then lands on E major, not E minor. That G♯ inside the E major chord is the leading note of A minor, so the last chord pulls hard back to the beginning.',
      'Falling bass lines sound like grief or resignation; this one adds the pull of a real dominant at the bottom, so you feel both the sinking and the inevitability.',
    ],
    film: 'Fate, tragedy and Mediterranean colour: a duel at dusk, a funeral procession, a character walking towards a decision they can’t take back.',
    play: 'Play A minor, G, F and E major. Listen to the bass falling one step at a time, then to the G♯ in the last chord, which wants to rise to A. Go round again and let that pull carry you.',
    figure: { progression: 'i-bVII-bVI-V', key: 'Am' },
    caption: 'The bass falls A, G, F, E. The G♯ in E major pulls back up to A.',
    terms: ['i', '♭VII', '♭VI', 'V'],
    chapter: 'dt.v1-05.16',
    unlock: { skills: ['progression.i-bVII-bVI-V'], chapters: ['dt.v1-05.16'] },
    drill: { progression: 'i-bVII-bVI-V', keys: ['Am', 'Dm', 'Em'] },
  },
  {
    id: 'picardy',
    formula: 'i – iv – V – I',
    kind: 'chords',
    name: 'The Picardy third',
    moods: ['Hopeful', 'Triumphant'],
    feeling: 'Light breaking through at the very last moment.',
    about: [
      'A piece in a minor key that ends on a major chord. In A minor the final chord should be A, C, E; raise the C to C♯ and it becomes A major. The name comes from that raised third.',
      'Everything before it has told your ear to expect minor, so the major ending lands as a surprise and a release at the same time.',
    ],
    film: 'Composers in Bach’s time ended minor-key pieces this way so often that it became a habit. In film it is the last chord of a cue when the story turns out all right after all.',
    play: 'Play A minor, D minor, E major and then A major instead of A minor. For the last chord keep your hand exactly where it is and raise only the C to C♯. Listen to how that one black key changes the ending from a sigh to a sunrise.',
    figure: { progression: 'i-iv-V-I', key: 'Am' },
    caption: 'The final chord is A major, not A minor: C rises to C♯.',
    terms: ['Picardy third', 'i', 'iv', 'V', 'I'],
    chapter: 'dt.v1-05.15',
    unlock: { skills: ['progression.i-iv-V-I'], chapters: ['dt.v1-05.15'] },
    drill: { progression: 'i-iv-V-I', keys: ['Am', 'Dm', 'Em'] },
  },
  {
    id: 'suspension',
    formula: 'sus4 – 3',
    kind: 'chords',
    name: 'Suspension and release',
    moods: ['Hopeful', 'Tense'],
    feeling: 'A held breath, then letting go.',
    about: [
      'In a sus4 chord the third is replaced by the fourth: Csus4 is C, F and G. The F sits a whole step under the G and a half step above the E your ear expects, and it wants to fall onto that E. That wanting is the whole point.',
      'The longer you hold the fourth, the stronger the release when it falls. A suspension is tension you control with time.',
    ],
    film: 'Pads and string swells that hang in the air, the moment of anticipation before a theme arrives, a long chord under a character deciding something. Chains of suspensions resolving one by one are the sound of emotional string writing.',
    play: 'Play Csus4, then let your middle finger fall from F to E while the other notes stay down. Do the same with Gsus4 to G, where C falls to B. Try holding the sus4 for longer each time and listen to how much sweeter the resolution becomes.',
    figure: { progression: 'Isus4-I-Vsus4-V', key: 'C' },
    caption: 'In each pair only one note moves: the fourth falls to the third.',
    cardStep: 0,
    terms: ['sus4', 'Csus4', 'Gsus4', 'Suspension'],
    chapter: 'dt.v1-04.11.05',
    unlock: {
      skills: ['chord.sus4', 'chord.sus2', 'progression.Isus4-I-Vsus4-V'],
      chapters: ['dt.v1-04.11.05'],
    },
    drill: { progression: 'Isus4-I-Vsus4-V', keys: ['C', 'G', 'F'] },
  },
  {
    id: 'pedal',
    formula: 'I – IV/1 – V/1 – I',
    kind: 'moves',
    name: 'The pedal tone',
    moods: ['Tense', 'Epic'],
    feeling: 'Ground that won’t move while the sky changes above it.',
    about: [
      'Hold one note in the bass, usually the tonic, while the chords above it change. When the chords move away from home but the bass doesn’t follow, they rub against it, and the tension builds. When the chords come home again, the rub disappears.',
      'Here the chords are I, IV and V over a held C. F major over C and G major over C both sound restless, because the bass refuses to agree with them.',
    ],
    film: 'Low strings or an organ holding one note under rising harmony is one of the most reliable ways to build tension: the approach to a battle, a reveal held back, the countdown before a launch.',
    play: 'Use both hands. Your left hand holds the low C and simply stays down; your right hand plays C major, F major, G major and C major above it. Listen to the F and G chords grind against the bass, and to the relief when the C chord returns.',
    figure: { progression: 'I-IV/1-V/1-I', key: 'C' },
    caption: 'The low C stays down under every chord. F and G major rub against it.',
    cardStep: 2,
    terms: ['Pedal point', 'IV', 'V'],
    chapter: 'dt.v1-05.08',
    unlock: { skills: ['progression.I-IV/1-V/1-I'], chapters: ['dt.v1-05.08'] },
    drill: { progression: 'I-IV/1-V/1-I', keys: ['C', 'G', 'F'] },
  },
  {
    id: 'open-fifths',
    formula: '1 + 5',
    kind: 'chords',
    name: 'Open fifths',
    moods: ['Epic', 'Mysterious'],
    feeling: 'Vast, ancient, neither happy nor sad.',
    about: [
      'Leave out the third and a chord loses its mood: D and A together are neither D major nor D minor. What is left is pure weight and space, the most stable sound two notes can make after the octave.',
      'Move that empty shape around without changing it and you get a sound like stone being moved: powerful, old and a little cold.',
    ],
    film: 'Mountains, empires, chant and the opening of an epic. Low brass and strings in open fifths sound enormous precisely because nothing in the chord tells you how to feel.',
    play: 'Play D and A together, then B♭ and F, then C and G, then D and A again. Your hand keeps exactly the same shape all the way. Listen to how solid each one is, and how the lack of a third leaves the mood up to you.',
    figure: { progression: 'i5-bVI5-bVII5-i5', key: 'Dm' },
    caption: 'Root and fifth only. The same shape moves from chord to chord.',
    cardStep: 0,
    terms: ['5', 'D5', 'Fifth'],
    chapter: 'dt.v1-04.11.06',
    unlock: { skills: ['chord.power', 'progression.i5-bVI5-bVII5-i5'], chapters: ['dt.v1-04.11.06'] },
    drill: { progression: 'i5-bVI5-bVII5-i5', keys: ['Dm', 'Am', 'Em'] },
  },
  {
    id: 'clusters',
    formula: 'notes a step apart',
    kind: 'chords',
    name: 'Clusters',
    moods: ['Tense', 'Mysterious', 'Dark'],
    feeling: 'Unease, or a soft shimmer, depending on how close you go.',
    about: [
      'A cluster is a group of notes right next to each other, pressed together. Notes a whole step apart blur into a soft, shimmering sound; add a half step and it turns uneasy, because the two neighbours rub.',
      'The gentlest way into clusters is the add9 chord played close: A minor with an added B gives you A, B and C side by side. The A and B are a whole step apart, the B and C only a half step.',
    ],
    film: 'Close, dark clusters that creep and slide are a staple of horror and thriller scoring. High and soft, the same idea becomes the glassy, shimmering texture of dreams and magic.',
    play: 'Play A, B, C and E together: thumb, index and middle finger on the three neighbours, little finger on the E. Listen for the rub between B and C. Then play F, G, A and C, the same shape on F major, where the cluster is all whole steps and sounds much softer.',
    figure: { progression: 'iadd9-bVIadd9', key: 'Am' },
    caption: 'A, B and C sit side by side. The half step between B and C is where the unease lives.',
    cardStep: 0,
    terms: ['Cluster', 'add9', 'Am(add9)'],
    chapter: 'dt.v1-04.07',
    chapterNote:
      'Deep Theory has no chapter on clusters yet. Voicings shows where they fit among other spacings.',
    unlock: { skills: ['chord.add9', 'progression.iadd9-bVIadd9'], chapters: ['dt.v1-04.07'] },
    drill: { progression: 'iadd9-bVIadd9', keys: ['Am', 'Dm', 'Em'] },
  },
]

export function codexEntry(id: string): CodexEntry | undefined {
  return CODEX.find((e) => e.id === id)
}
