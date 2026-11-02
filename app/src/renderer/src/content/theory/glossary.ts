/**
 * Every term Keyline uses, explained the way a teacher would. The same entries appear on the Glossary page and in the
 * TheoryTerm pop-up wherever the term is shown. Chord symbols (Dm7, F♯°) and numerals (ii7, ♭VI) that aren't listed
 * here are explained by `terms.ts`, which builds on the entry for their quality.
 */

export interface GlossaryEntry {
  id: string
  term: string
  /** How to say it aloud, for symbols. */
  reads?: string
  /** Other ways it is written, which also find this entry. */
  also?: string[]
  /** Paragraphs, in the reader's inline Markdown. */
  text: string[]
  /** The Crash Course chapter that teaches it. */
  chapter?: string
  /** The Deep Theory chapter that goes further. */
  deep?: string
  related?: string[]
  /** What the mini keyboard shows: a chord symbol, or "scale:C" for a scale. */
  example?: string
}

export const GLOSSARY: GlossaryEntry[] = [
  // ---------------------------------------------------------------- Chord symbols
  {
    id: 'major',
    term: 'Major chord',
    also: ['major triad', 'maj'],
    text: [
      'A major chord is a root, the major third above it and the perfect fifth: C, E and G in C. A chord symbol with just a letter, like `C` or `F♯`, always means a major chord.',
      'It sounds bright and settled, which is why it is the chord most pieces come home to.',
    ],
    chapter: 'cc.7',
    deep: 'dt.v1-04.11.01',
    related: ['minor', 'triad', 'third'],
    example: 'C',
  },
  {
    id: 'minor',
    term: 'm',
    reads: 'minor',
    also: ['minor chord', 'minor triad', 'min'],
    text: [
      'A small `m` after the letter means a minor chord: the root, a minor third and a perfect fifth. `Cm` is C, E♭ and G.',
      'The only difference from major is the third, a half step lower. That one note turns the mood from bright to darker and more inward.',
    ],
    chapter: 'cc.7',
    deep: 'dt.v1-04.11.02',
    related: ['major', 'third'],
    example: 'Cm',
  },
  {
    id: 'dim',
    term: '°',
    reads: 'diminished',
    also: ['dim', 'diminished', 'diminished triad'],
    text: [
      'The small circle means diminished: a minor third and a fifth that is a half step lower than usual. `B°` is B, D and F.',
      'It sounds tense and unstable, because the outer notes form a tritone. In a major key it is the vii° chord, and it nearly always moves on to I.',
    ],
    chapter: 'cc.7',
    deep: 'dt.v1-04.11.03',
    related: ['tritone', 'dim7', 'half-diminished'],
    example: 'B°',
  },
  {
    id: 'aug',
    term: '+',
    reads: 'augmented',
    also: ['aug', 'augmented', 'augmented triad'],
    text: [
      'A plus sign means augmented: a major third and a fifth raised by a half step. `C+` is C, E and G♯.',
      'All three notes are the same distance apart, so the chord has no clear home. That floating, dreamlike quality is why film composers use it for moments when something isn’t quite real.',
    ],
    chapter: 'cc.7',
    deep: 'dt.v1-04.11.04',
    related: ['dim'],
    example: 'C+',
  },
  {
    id: 'sus4',
    term: 'sus4',
    reads: 'suspended four',
    also: ['sus', 'suspended', 'suspended chord', 'sus2'],
    text: [
      'In a sus4 chord, the third is taken out and the fourth note above the root goes in its place. In C, that gives you C, F and G instead of C, E and G. The third is the note that tells your ear whether a chord is major or minor, so without it a sus4 chord sounds as though it hasn’t quite made up its mind.',
      'The name comes from older music, where the fourth was a note held over from the chord before, which then fell down a step to the third. Composers still use it that way: play `Csus4`, then let the F drop to E, and you will feel the tension let go. A sus2 chord uses the 2nd instead, C, D and G, and sounds more open still.',
      'Producers also like sus chords on their own, left unresolved, for an open, modern sound that is neither happy nor sad. They sit especially well in pads and in the middle of a string section.',
    ],
    chapter: 'cc.8',
    deep: 'dt.v1-04.11.05',
    related: ['third', 'power'],
    example: 'Csus4',
  },
  {
    id: 'power',
    term: '5',
    reads: 'five, or power chord',
    also: ['power chord'],
    text: [
      'A 5 after the letter means only the root and the fifth, with no third: `C5` is C and G.',
      'With no third it is neither major nor minor, just weight. Low brass and distorted guitars use it for exactly that reason.',
    ],
    chapter: 'cc.7',
    deep: 'dt.v1-04.11.06',
    related: ['sus4', 'fifth'],
    example: 'C5',
  },
  {
    id: 'dom7',
    term: '7',
    reads: 'seven, or dominant seventh',
    also: ['dominant seventh', 'dominant 7th'],
    text: [
      'A plain 7 after the letter adds the minor seventh to a major chord: `G7` is G, B, D and F. This is the dominant seventh.',
      'It is easy to assume a 7 means the major seventh, but it doesn’t: only `maj7` does. The dominant seventh is the V7 chord of a key, and it pulls harder towards home than any other chord.',
    ],
    chapter: 'cc.8',
    deep: 'dt.v1-04.11.07',
    related: ['maj7', 'm7', 'dominant'],
    example: 'G7',
  },
  {
    id: 'maj7',
    term: 'maj7',
    reads: 'major seven',
    also: ['major seventh', 'Δ7', 'M7', 'Δ'],
    text: [
      'A maj7 chord is a major chord with the major seventh on top: `Cmaj7` is C, E, G and B. Some charts write it with a triangle, `CΔ7`.',
      'The seventh is only a half step below the octave, which gives the chord its soft, dreamy shimmer. It is the I and IV chord of a major key in seventh-chord harmony.',
    ],
    chapter: 'cc.8',
    deep: 'dt.v1-04.11.08',
    related: ['dom7', 'm7'],
    example: 'Cmaj7',
  },
  {
    id: 'minor-major-seventh',
    term: 'm(maj7)',
    reads: 'minor, major seven',
    also: ['mMaj7', 'minor-major seventh', 'minor major seventh', 'm(maj7)', 'Bond chord'],
    text: [
      'A minor chord with a major seventh on top: `Cm(maj7)` is C, E♭, G and B. The minor third says dark, the major seventh says bright, and together they sound uneasy and cinematic.',
      'It is the tonic chord of harmonic minor and of melodic minor, and the chord on E is often called the Bond chord. Let its top note fall a half step and the tension relaxes into a minor seventh.',
    ],
    deep: 'dt.v1-04.11.12',
    related: ['m7', 'maj7'],
    example: 'Cm(maj7)',
  },
  {
    id: 'm7',
    term: 'm7',
    reads: 'minor seven',
    also: ['minor seventh'],
    text: [
      'An m7 chord is a minor chord with the minor seventh on top: `Dm7` is D, F, A and C.',
      'It is mellow and smooth, and very common: the ii, iii and vi chords of a major key are all minor sevenths.',
    ],
    chapter: 'cc.8',
    deep: 'dt.v1-04.11.09',
    related: ['dom7', 'maj7'],
    example: 'Dm7',
  },
  {
    id: 'ninth',
    term: '9, maj9, m9',
    reads: 'nine, major nine, minor nine',
    also: ['ninth chord', 'dominant ninth', 'major ninth', 'minor ninth', 'dom9'],
    text: [
      'A ninth chord is a seventh chord with the ninth above the root added on top: `G9` is G, B, D, F and A. The ninth is the second note of the scale, an octave up, so it sits just above the root and gives the chord a soft, spread-out sound.',
      'The letter in front says which seventh is underneath. `Cmaj9` has a major seventh, `C9` a dominant one and `Cm9` a minor one. Pianists often leave out the fifth, because the root and the ninth are doing the work.',
    ],
    related: ['dom7', 'maj7', 'm7'],
    example: 'G9',
  },
  {
    id: 'eleventh',
    term: '11, m11',
    reads: 'eleven, minor eleven',
    also: ['eleventh chord', 'dominant eleventh', 'minor eleventh'],
    text: [
      'An eleventh chord stacks the fourth of the scale, an octave up, on top of a ninth chord. The fourth clashes with the major third, so a dominant eleventh, `C11`, is normally played without its third: C, G, B♭, D, F. It sounds suspended, like a sus4 with a ninth.',
      'A minor eleventh, `Cm11`, has no such clash, because its third is already minor. It is one of the most atmospheric chords on the keyboard.',
    ],
    related: ['ninth', 'sus4'],
    example: 'Cm11',
  },
  {
    id: 'thirteenth',
    term: '13, maj13, m13',
    reads: 'thirteen',
    also: ['thirteenth chord', 'dominant thirteenth'],
    text: [
      'A thirteenth chord adds the sixth of the scale, an octave up, to a ninth chord. In theory it has seven different notes, one of every letter; in practice nobody plays them all. Keep the root, the third, the seventh, the ninth and the thirteenth: `C13` is C, E, B♭, D and A.',
      'The thirteenth is the same note as the sixth. What makes it a thirteenth is that a seventh sits underneath it, which makes it a rich, jazzy chord rather than a sweet sixth chord.',
    ],
    related: ['ninth', 'six'],
    example: 'C13',
  },
  {
    id: 'altered',
    term: '7♭9, 7♯9, 7♯5, 7♭5',
    reads: 'seven flat nine, seven sharp nine, seven sharp five, seven flat five',
    also: ['altered dominant', 'altered chord'],
    text: [
      'An altered dominant is a dominant seventh with the fifth or the ninth nudged up or down by a half step: `G7♭9` is G, B, D, F and A♭. The altered note adds tension, so the chord pulls even harder towards home.',
      'They are the chords of jazz turnarounds and of a lot of tense film harmony. `7♯9` is the "Hendrix chord", and it is the one place where the major third and the minor third sound together.',
    ],
    related: ['dom7', 'tritone'],
    example: 'G7♭9',
  },
  {
    id: 'quartal',
    term: 'Quartal chord',
    also: ['quartal', 'fourths chord', 'stacked fourths'],
    text: [
      'A quartal chord is built from fourths instead of thirds: C, F and B♭, each a perfect fourth above the last. There is no third, so it is neither major nor minor; it simply hangs in the air.',
      'It is the sound of modern jazz piano and of a lot of open, ambient film music. Because every gap is the same size, you can slide the same shape up and down the keyboard.',
    ],
    related: ['sus4', 'power'],
    example: 'Cquartal',
  },
  {
    id: 'polychord',
    term: 'Polychord',
    reads: 'D over C',
    also: ['polychords', 'bitonal chord'],
    text: [
      'A polychord is two chords played at once, one over the other, usually with a triad in each hand. Written `D|C`, it is a D major chord over a C major chord: C, E, G, D, F♯ and A.',
      'The two chords belong to different keys, so the sound is dense and bright. Stravinsky put F♯ major over C major in *Petrushka*, and film composers still use the same pair for magic and menace.',
    ],
    related: ['major', 'tritone'],
  },
  {
    id: 'half-diminished',
    term: 'm7♭5',
    reads: 'minor seven flat five, or half-diminished',
    also: ['ø', 'ø7', 'half-diminished', 'm7b5'],
    text: [
      'A diminished triad with a minor seventh on top: `Bm7♭5` is B, D, F and A. It is often written with a slashed circle, `Bø7`.',
      'It is the vii chord of a major key and the ii chord of a minor key, where it leads beautifully into V.',
    ],
    chapter: 'cc.10',
    deep: 'dt.v1-04.11.10',
    related: ['dim', 'dim7'],
    example: 'Bm7♭5',
  },
  {
    id: 'dim7',
    term: '°7',
    reads: 'diminished seven',
    also: ['dim7', 'diminished seventh'],
    text: [
      'A diminished seventh stacks three minor thirds: `B°7` is B, D, F and A♭. Every note is the same distance from the next.',
      'Because it is completely symmetrical it can resolve in several directions, which makes it a favourite for sudden twists, silent-film villains and dramatic turns.',
    ],
    deep: 'dt.v1-04.11.11',
    related: ['dim', 'half-diminished'],
    example: 'B°7',
  },
  {
    id: 'add9',
    term: 'add9',
    reads: 'add nine',
    also: ['added ninth', 'add2'],
    text: [
      'An add9 chord keeps the triad and adds the 9th, which is the 2nd an octave up: `Cadd9` is C, E, G and D.',
      'Unlike a sus chord it keeps its third, so it still sounds major or minor, just wider and more open. On a small keyboard you can play the D right next to the C: C, D, E, G.',
    ],
    chapter: 'cc.8',
    deep: 'dt.v1-04.04',
    related: ['sus4', 'extension'],
    example: 'Cadd9',
  },
  {
    id: 'six',
    term: '6',
    reads: 'six',
    also: ['sixth chord', 'added sixth'],
    text: [
      'A 6 after the letter adds the major sixth to the chord: `C6` is C, E, G and A.',
      'It is a gentler colour than a seventh, warm and slightly old-fashioned, and it doesn’t pull anywhere.',
    ],
    chapter: 'cc.8',
    deep: 'dt.v1-04.04',
    related: ['add9'],
    example: 'C6',
  },
  {
    id: 'slash',
    term: 'Slash chord',
    also: ['/', 'over'],
    text: [
      'A slash in a chord symbol names the bass note: `C/E` is a C major chord with E at the bottom, said "C over E".',
      'Most slash chords are inversions. Others put a note outside the chord in the bass, which composers use to make a bass line walk smoothly while the chords above it change.',
    ],
    chapter: 'cc.8',
    deep: 'dt.v1-04.09',
    related: ['inversion', 'voice-leading'],
    example: 'C/E',
  },

  // ---------------------------------------------------------------- Chords and harmony
  {
    id: 'triad',
    term: 'Triad',
    text: [
      'A three-note chord built from two stacked thirds: a root, a third and a fifth.',
      'There are four kinds, major, minor, diminished and augmented, and almost every chord you will play is one of them, sometimes with an extra note on top.',
    ],
    chapter: 'cc.7',
    deep: 'dt.v1-04.02',
    related: ['root', 'third', 'fifth'],
    example: 'C',
  },
  {
    id: 'root',
    term: 'Root',
    text: [
      'The note a chord is built on and named after. In `Dm7` the root is D.',
      'The root doesn’t have to be the lowest note you play. When another note is in the bass, the chord is in an inversion.',
    ],
    chapter: 'cc.7',
    related: ['triad', 'inversion'],
    example: 'C',
  },
  {
    id: 'third',
    term: 'Third',
    text: [
      'The interval of three letter names, such as C to E. A major third is four half steps and a minor third is three.',
      'In a chord, the third is the note that decides between major and minor, so it carries most of the chord’s emotion.',
    ],
    chapter: 'cc.3',
    deep: 'dt.v1-02.11.05',
    related: ['interval', 'major', 'minor'],
  },
  {
    id: 'fifth',
    term: 'Fifth',
    text: [
      'The interval of five letter names, such as C to G. A perfect fifth is seven half steps.',
      'It is the most stable interval after the octave, which is why it holds most chords together and why power chords are nothing but a root and a fifth.',
    ],
    chapter: 'cc.3',
    deep: 'dt.v1-02.11.08',
    related: ['interval', 'power'],
  },
  {
    id: 'seventh-chord',
    term: 'Seventh chord',
    also: ['seventh', '7th chord'],
    text: [
      'A triad with one more third on top, the seventh above the root. Four notes instead of three.',
      'The three you will meet most are the major seventh, the dominant seventh and the minor seventh, and the difference between them is what makes `Cmaj7`, `C7` and `Cm7` sound so different.',
    ],
    chapter: 'cc.10',
    deep: 'dt.v1-04.03',
    related: ['maj7', 'dom7', 'm7'],
    example: 'Cmaj7',
  },
  {
    id: 'extension',
    term: 'Extension',
    also: ['extended chord', '9th', '11th', '13th'],
    text: [
      'Notes added above the seventh: the 9th, 11th and 13th. They are the 2nd, 4th and 6th of the scale, placed an octave higher.',
      'Extensions add colour without changing what a chord does. A `Cmaj9` still sounds like home, only richer.',
    ],
    deep: 'dt.v1-04.04',
    related: ['add9', 'seventh-chord'],
  },
  {
    id: 'inversion',
    term: 'Inversion',
    also: ['first inversion', 'second inversion', 'third inversion', 'root position'],
    text: [
      'An inversion is a chord with a note other than the root at the bottom. In first inversion the third is lowest, in second inversion the fifth, and in third inversion the seventh. With the root at the bottom, a chord is in root position.',
      'Inversions are how keyboard players move between chords with as little movement as possible. The chord stays the same; only its shape changes. In numerals, a 6 after the numeral (`I6`) means first inversion, and 64 (`I64`) means second inversion.',
    ],
    chapter: 'cc.10',
    deep: 'dt.v1-04.06',
    related: ['voice-leading', 'slash'],
    example: 'C/E',
  },
  {
    id: 'voicing',
    term: 'Voicing',
    text: [
      'The way the notes of a chord are arranged: which notes are on top, how far apart they are, and which are doubled.',
      'The same `Cmaj7` can sound tight and jazzy or wide and cinematic depending on its voicing. Choosing a voicing is the first step of orchestrating a chord.',
    ],
    deep: 'dt.v1-04.07',
    related: ['inversion', 'voice-leading'],
  },
  {
    id: 'voice-leading',
    term: 'Voice leading',
    text: [
      'Moving from one chord to the next by keeping the notes the two chords share and moving every other note the shortest possible distance.',
      'It is what makes a progression sound smooth, and it is how a string section turns a list of chords into lines each player can sing.',
    ],
    chapter: 'cc.10',
    deep: 'dt.v1-05.06',
    related: ['inversion', 'voicing'],
  },
  {
    id: 'diatonic',
    term: 'Diatonic',
    text: [
      'Belonging to the key. A diatonic chord uses only notes from the key’s scale.',
      'Every major key has seven diatonic triads, and they always follow the same pattern: major, minor, minor, major, major, minor, diminished.',
    ],
    chapter: 'cc.9',
    deep: 'dt.v1-05.02',
    related: ['roman-numeral', 'chromatic'],
  },
  {
    id: 'chromatic',
    term: 'Chromatic',
    text: [
      'Using notes from outside the key. A chromatic note or chord is borrowed from somewhere else for colour.',
      'The chromatic scale is all twelve notes in half steps.',
    ],
    deep: 'dt.v1-03.15',
    related: ['diatonic', 'modal-interchange'],
  },
  {
    id: 'roman-numeral',
    term: 'Roman numeral',
    also: ['numeral', 'numerals'],
    text: [
      'A way of naming a chord by the scale degree it is built on. In C major, `IV` is F major and `vi` is A minor.',
      'Capital numerals are major chords and lower-case ones are minor. Because numerals describe the job a chord does rather than its letters, a progression written in numerals works in every key.',
    ],
    chapter: 'cc.9',
    deep: 'dt.v1-05.03',
    related: ['diatonic', 'scale-degree'],
  },
  {
    id: 'progression',
    term: 'Chord progression',
    also: ['progression'],
    text: [
      'A series of chords played one after another. Most music repeats a short progression, often four chords long.',
      'Progressions are usually written in Roman numerals, such as I–V–vi–IV, so they can be played in any key.',
    ],
    chapter: 'cc.9',
    deep: 'dt.v1-05.19',
    related: ['roman-numeral', 'cadence'],
  },
  {
    id: 'tonic',
    term: 'Tonic',
    text: [
      'The home note of a key, and the chord built on it. In D major, the tonic is D and the tonic chord is D major.',
      'It is the point of rest that everything else in the key leans towards.',
    ],
    chapter: 'cc.4',
    deep: 'dt.v1-05.04',
    related: ['dominant', 'subdominant', 'key'],
  },
  {
    id: 'dominant',
    term: 'Dominant',
    text: [
      'The fifth degree of a key and the chord built on it, V. In C major the dominant is G.',
      'The dominant chord contains the leading tone, so it pulls strongly back to the tonic. V to I is the strongest ending there is.',
    ],
    chapter: 'cc.11',
    deep: 'dt.v1-05.04',
    related: ['tonic', 'leading-tone', 'cadence'],
  },
  {
    id: 'subdominant',
    term: 'Subdominant',
    text: [
      'The fourth degree of a key and the chord built on it, IV. In C major the subdominant is F.',
      'It moves away from home without much tension, so it often begins the journey from the tonic towards the dominant.',
    ],
    chapter: 'cc.11',
    deep: 'dt.v1-05.04',
    related: ['tonic', 'dominant'],
  },
  {
    id: 'leading-tone',
    term: 'Leading tone',
    also: ['leading note'],
    text: [
      'The seventh note of the scale, a half step below the tonic. In C major it is B.',
      'It sounds as if it wants to rise to the tonic, which is where the pull of the V chord comes from.',
    ],
    chapter: 'cc.11',
    related: ['dominant', 'tonic'],
  },
  {
    id: 'cadence',
    term: 'Cadence',
    text: [
      'The two chords that end a phrase, the musical version of punctuation. V–I is a full stop, IV–I a gentle amen, a phrase ending on V is a question, and V–vi is a surprise.',
      'Cadences are one of the main ways a cue controls when the audience feels relief.',
    ],
    chapter: 'cc.11',
    deep: 'dt.v1-05.05',
    related: ['dominant', 'tonic'],
  },
  {
    id: 'modal-interchange',
    term: 'Borrowed chord',
    also: ['modal interchange', 'borrowed chords', 'modal mixture'],
    text: [
      'A chord taken from the parallel key, usually from minor into major. In C major, `A♭` (♭VI), `B♭` (♭VII) and `Fm` (iv) are all borrowed from C minor.',
      'Borrowed chords are the sound of epic film music: a major key that suddenly darkens, or a heroic lift on ♭VI–♭VII–I.',
    ],
    deep: 'dt.v1-05.11',
    related: ['chromatic', 'roman-numeral'],
    example: 'A♭',
  },
  {
    id: 'chromatic-mediant',
    term: 'Chromatic mediant',
    also: ['chromatic mediants'],
    text: [
      'Two chords of the same kind, usually both major, whose roots are a third apart, such as C major and A♭ major, or C major and E major. They share one note, and the other notes move by a half step, so the change is smooth but the colour is a surprise.',
      'It is the signature move of film music: play C and then A♭ and you will hear a scene open up in front of you.',
    ],
    deep: 'dt.v1-05.11.1',
    related: ['modal-interchange', 'chromatic'],
    example: 'A♭',
  },
  {
    id: 'picardy',
    term: 'Picardy third',
    also: ['picardy', 'tierce de picardie'],
    text: [
      'Ending a piece in a minor key on a major chord. In A minor, the last chord becomes A major: the C is raised to C♯.',
      'After a whole piece in minor, that one raised note sounds like light breaking through, which is why it is so often saved for the very last bar.',
    ],
    deep: 'dt.v1-05.15',
    related: ['cadence', 'tonic'],
    example: 'A',
  },
  {
    id: 'suspension',
    term: 'Suspension',
    also: ['suspensions', 'suspended'],
    text: [
      'A note held over from one chord into the next, where it doesn’t belong, before it falls to a note that does. A sus4 chord resolving to a major chord, `Csus4` to `C`, is the simplest example: the F falls to E.',
      'The held note makes your ear wait, and the fall gives it what it was waiting for. The longer you hold it, the stronger the release.',
    ],
    deep: 'dt.v1-04.11.05',
    related: ['sus4'],
    example: 'Csus4',
  },
  {
    id: 'cluster',
    term: 'Cluster',
    also: ['clusters', 'tone cluster'],
    text: [
      'A group of notes right next to each other, played together: C, D and E, say. Whole steps blur into a soft shimmer; half steps rub and sound uneasy.',
      'Close and low, clusters are a staple of horror scoring. High and soft, they sound glassy and dreamlike.',
    ],
    deep: 'dt.v1-04.08.1',
    related: ['voicing', 'add9'],
  },
  {
    id: 'secondary-dominant',
    term: 'Secondary dominant',
    text: [
      'The dominant chord of a chord other than the tonic. In C major, `D7` is the V of G, written V/V.',
      'It gives a passing moment of extra pull towards the next chord, without leaving the key.',
    ],
    deep: 'dt.v1-05.10',
    related: ['dominant', 'modulation'],
    example: 'D7',
  },
  {
    id: 'neapolitan',
    term: 'Neapolitan chord',
    reads: 'N six',
    also: ['neapolitan sixth', 'N6', 'flat two chord'],
    text: [
      'A major chord built on the lowered second note of the scale, almost always played in first inversion, which is why it is written N6. In C minor it is D♭, F and A♭, with the F in the bass.',
      'It stands in for the iv chord before the dominant, and it has the dark, pleading sound of an old opera. The half step between its root and the tonic is what gives it the ache.',
    ],
    related: ['subdominant', 'dominant'],
    example: 'D♭',
  },
  {
    id: 'augmented-sixth',
    term: 'Augmented sixth',
    reads: 'Italian, French and German sixth',
    also: ['augmented sixth chord', 'It+6', 'Fr+6', 'Ger+6', 'Italian sixth', 'French sixth', 'German sixth'],
    text: [
      'A chord with the lowered sixth of the key in the bass and the raised fourth above it, an augmented sixth apart. In C minor that is A♭ and F♯. The two notes pull outwards, the A♭ down and the F♯ up, and meet on the octave of G, the dominant.',
      'There are three flavours. The Italian has just those two notes and a C between them. Add an E♭ and you have the German; add a D instead and you have the French. They all do the same job, which is to lead the music into V with great force.',
    ],
    related: ['dominant', 'tritone'],
  },
  {
    id: 'tritone-substitution',
    term: 'Tritone substitution',
    also: ['tritone sub', 'subV7', 'flat two seven'],
    text: [
      'Replacing the dominant seventh with the dominant seventh a tritone away. In C, G7 becomes D♭7. The two chords share the same third and seventh, B and F in one and F and C♭ in the other, which is why the swap works.',
      'The bass now falls by a half step to the tonic instead of rising a fourth, which is the smooth chromatic line behind a lot of jazz and film writing.',
    ],
    related: ['dom7', 'tritone', 'dominant'],
    example: 'D♭7',
  },
  {
    id: 'pedal',
    term: 'Pedal point',
    also: ['pedal', 'drone'],
    text: [
      'A note held, usually in the bass, while the chords above it change.',
      'Low strings on a pedal while the harmony moves above is one of the most reliable ways to build tension in a cue.',
    ],
    deep: 'dt.v1-05.08',
    related: ['voicing'],
  },
  {
    id: 'modulation',
    term: 'Modulation',
    also: ['key change'],
    text: [
      'Moving from one key to another so that the music has a new home.',
      'Moving to a close key on the circle of fifths sounds natural; jumping up a step or a third gives the lift you hear in a final chorus or a big reveal.',
    ],
    deep: 'dt.v1-05.17',
    related: ['key', 'circle-of-fifths'],
  },

  // ---------------------------------------------------------------- Notes, intervals and scales
  {
    id: 'half-step',
    term: 'Half step',
    also: ['semitone', 'half steps', 'semitones'],
    text: [
      'The smallest distance on the keyboard: from one key to the very next, black or white. One row in your piano roll.',
      'Twelve half steps make an octave.',
    ],
    chapter: 'cc.2',
    related: ['whole-step', 'interval'],
  },
  {
    id: 'whole-step',
    term: 'Whole step',
    also: ['tone', 'whole tone', 'whole steps'],
    text: ['Two half steps: from C to D, or from E to F♯. Two rows in your piano roll.'],
    chapter: 'cc.2',
    related: ['half-step'],
  },
  {
    id: 'sharp',
    term: '♯',
    reads: 'sharp',
    also: ['sharp', '#'],
    text: [
      'A sharp raises a note by a half step. F♯ is the black key just above F.',
      'Sharps are used in keys on the right-hand side of the circle of fifths, such as G, D and A major.',
    ],
    chapter: 'cc.2',
    related: ['flat', 'enharmonic'],
  },
  {
    id: 'flat',
    term: '♭',
    reads: 'flat',
    also: ['flat'],
    text: [
      'A flat lowers a note by a half step. B♭ is the black key just below B.',
      'In numerals and scale degrees, a flat means "a half step lower than in the major scale": ♭3 is the minor third, and ♭VI is a major chord on the lowered sixth.',
    ],
    chapter: 'cc.2',
    related: ['sharp', 'enharmonic'],
  },
  {
    id: 'enharmonic',
    term: 'Enharmonic',
    text: [
      'Two names for the same key on the keyboard, such as C♯ and D♭.',
      'Which name is correct depends on the key: each scale uses every letter once, so G major has F♯, never G♭.',
    ],
    chapter: 'cc.2',
    related: ['sharp', 'flat'],
  },
  {
    id: 'octave',
    term: 'Octave',
    text: [
      'The distance from one note up to the next note with the same name, twelve half steps.',
      'The two notes blend so completely that they sound like the same note at a different height, which is why they share a name.',
    ],
    chapter: 'cc.1',
    deep: 'dt.v1-02.06',
    related: ['middle-c', 'interval'],
  },
  {
    id: 'middle-c',
    term: 'Middle C',
    also: ['C3', 'C4'],
    text: [
      'The C in the middle of a full piano, MIDI note 60.',
      'Most DAWs call it C3, scientific pitch notation calls it C4, and FL Studio calls it C5. They all mean the same key. You can choose which name Keyline shows in Settings.',
    ],
    chapter: 'cc.1',
    deep: 'dt.v1-02.07',
    related: ['octave'],
  },
  {
    id: 'interval',
    term: 'Interval',
    text: [
      'The distance between two notes, named by counting letters (a third, a fifth) and by its exact size in half steps (major, minor, perfect).',
      'Chords are built from intervals, and each interval has its own character: a fifth sounds open, a major third bright, a minor second tense.',
    ],
    chapter: 'cc.3',
    deep: 'dt.v1-02.08',
    related: ['third', 'fifth', 'tritone'],
  },
  {
    id: 'tritone',
    term: 'Tritone',
    text: [
      'The interval of six half steps, exactly half an octave: C to F♯.',
      'It is the most unstable interval, and it sits at the heart of the dominant seventh and the diminished chord, which is why both of them want to move.',
    ],
    chapter: 'cc.3',
    deep: 'dt.v1-02.11.07',
    related: ['interval', 'dim', 'dom7'],
  },
  {
    id: 'scale',
    term: 'Scale',
    text: [
      'A set of notes in order, from a home note up to the octave, following a pattern of steps.',
      'The scale a piece uses decides which notes and chords sound like they belong.',
    ],
    chapter: 'cc.4',
    deep: 'dt.v1-03.01',
    related: ['major-scale', 'minor-scale', 'mode'],
    example: 'scale:C',
  },
  {
    id: 'major-scale',
    term: 'Major scale',
    text: [
      'The scale built from the pattern whole, whole, half, whole, whole, whole, half. On C it is all the white keys.',
      'It is the reference every other scale is described against.',
    ],
    chapter: 'cc.4',
    deep: 'dt.v1-03.03',
    related: ['scale', 'minor-scale', 'scale-degree'],
    example: 'scale:C',
  },
  {
    id: 'minor-scale',
    term: 'Minor scale',
    also: ['natural minor', 'harmonic minor', 'melodic minor', 'aeolian'],
    text: [
      'The natural minor scale lowers the 3rd, 6th and 7th of the major scale: C, D, E♭, F, G, A♭, B♭.',
      'The harmonic minor raises the 7th again so the V chord pulls home, and the melodic minor raises both the 6th and 7th on the way up.',
    ],
    chapter: 'cc.5',
    deep: 'dt.v1-03.05',
    related: ['major-scale', 'relative'],
    example: 'scale:Am',
  },
  {
    id: 'pentatonic',
    term: 'Pentatonic',
    text: [
      'A five-note scale. The major pentatonic leaves out the 4th and 7th of the major scale, so it has no half steps at all.',
      'Because nothing in it clashes, almost any order of its notes sounds good, which makes it perfect for melodies and improvising.',
    ],
    deep: 'dt.v1-03.08',
    related: ['scale'],
    example: 'scale:C:majorPentatonic',
  },
  {
    id: 'mode',
    term: 'Mode',
    also: ['modes', 'dorian', 'lydian', 'mixolydian', 'phrygian', 'locrian', 'ionian'],
    text: [
      'A scale that uses the notes of a major scale but treats a different note as home. Starting C major’s notes on D gives you D Dorian.',
      'Each mode has its own colour: Lydian sounds bright and magical, Dorian hopeful, Phrygian dark and ancient. Film composers use them to give a scene a particular light.',
    ],
    deep: 'dt.v1-03.11',
    related: ['scale', 'major-scale'],
    example: 'scale:D:dorian',
  },
  {
    id: 'scale-degree',
    term: 'Scale degree',
    also: ['degree', 'degrees'],
    text: [
      'The number of a note in its scale, counting the tonic as 1. In G major, degree 3 is B.',
      'Melodies and chords described in degrees work in every key.',
    ],
    chapter: 'cc.4',
    deep: 'dt.v1-03.02',
    related: ['tonic', 'roman-numeral'],
  },
  {
    id: 'key',
    term: 'Key',
    text: [
      'A home note together with the scale built on it, such as D major or F minor.',
      'Saying a piece is in a key tells you where it comes to rest and which notes it mostly uses.',
    ],
    chapter: 'cc.6',
    deep: 'dt.v1-03.20',
    related: ['key-signature', 'circle-of-fifths', 'tonic'],
  },
  {
    id: 'key-signature',
    term: 'Key signature',
    text: [
      'The set of sharps or flats a key uses. D major has two sharps, F♯ and C♯.',
      'Sharps and flats always arrive in the same order, so the number of them tells you exactly which ones they are.',
    ],
    chapter: 'cc.6',
    deep: 'dt.v1-03.21',
    related: ['key', 'circle-of-fifths'],
  },
  {
    id: 'circle-of-fifths',
    term: 'Circle of fifths',
    text: [
      'All twelve keys arranged so that each one is a fifth above the last. Going clockwise adds a sharp; going anticlockwise adds a flat.',
      'Neighbours on the circle share all but one note, so moving between them sounds smooth. Keys across the circle sound far apart.',
    ],
    chapter: 'cc.6',
    deep: 'dt.v1-03.22',
    related: ['key', 'key-signature', 'relative'],
  },
  {
    id: 'relative',
    term: 'Relative key',
    also: ['relative minor', 'relative major'],
    text: [
      'A major key and a minor key that share all their notes. A minor is the relative minor of C major.',
      'The relative minor always starts on the 6th degree of the major scale.',
    ],
    chapter: 'cc.5',
    related: ['minor-scale', 'key'],
  },

  // ---------------------------------------------------------------- Rhythm
  {
    id: 'bpm',
    term: 'BPM',
    reads: 'beats per minute',
    also: ['tempo', 'beats per minute'],
    text: [
      'Tempo, the speed of the beat, measured in beats per minute. At 120 BPM there are two beats every second.',
      'In Keyline’s tempo mode, the lane moves at this speed; in wait mode it waits for you instead.',
    ],
    chapter: 'cc.12',
    deep: 'dt.v1-06.02',
    related: ['beat', 'bar'],
  },
  {
    id: 'beat',
    term: 'Beat',
    also: ['pulse'],
    text: [
      'The steady pulse of the music, the thing you tap your foot to. Each thin line in the piano roll is a beat.',
    ],
    chapter: 'cc.12',
    deep: 'dt.v1-06.02',
    related: ['bpm', 'bar'],
  },
  {
    id: 'bar',
    term: 'Bar',
    also: ['measure', 'bars'],
    text: [
      'A group of beats, usually four. The thicker lines in the piano roll mark the start of each bar.',
      'The time signature says how many beats each bar holds.',
    ],
    chapter: 'cc.12',
    deep: 'dt.v1-06.06',
    related: ['beat', 'time-signature'],
  },
  {
    id: 'time-signature',
    term: 'Time signature',
    also: ['4/4', '3/4', '6/8', 'metre', 'meter'],
    text: [
      'Two numbers that say how the beats are grouped. 4/4 is four beats to a bar, 3/4 is three, and 6/8 is two groups of three quick beats.',
      'It changes the feel of the music more than you might expect: the same melody in 3/4 and 4/4 can sound like two different pieces.',
    ],
    chapter: 'cc.12',
    deep: 'dt.v1-06.06',
    related: ['bar', 'beat'],
  },
  {
    id: 'syncopation',
    term: 'Syncopation',
    text: [
      'Putting the emphasis between the beats instead of on them.',
      'It gives music its push and groove, and it is what makes an ostinato feel driven rather than mechanical.',
    ],
    deep: 'dt.v1-06.08',
    related: ['beat'],
  },
  {
    id: 'ostinato',
    term: 'Ostinato',
    text: [
      'A short pattern repeated over and over, often in the strings or low piano.',
      'Ostinatos are the engine of action cues: the harmony changes above them, but the pattern keeps driving.',
    ],
    related: ['syncopation', 'pedal'],
  },
  {
    id: 'velocity',
    term: 'Velocity',
    text: [
      'How hard you strike a key, sent by your keyboard as a number from 1 to 127.',
      'Orchestral libraries use it to choose between recordings of soft and loud playing, so velocity changes the colour of a sound, not only its volume.',
    ],
    related: ['legato'],
  },
  {
    id: 'legato',
    term: 'Legato',
    text: [
      'Playing notes smoothly joined, with no gap between them. On a keyboard that means holding each note until the next one has started.',
      'Many orchestral libraries switch to a legato patch when your notes overlap slightly, so how you join notes changes the sound you get.',
    ],
    related: ['velocity'],
  },
  {
    id: 'timbre',
    term: 'Timbre',
    text: [
      'The colour of a sound, the thing that makes a flute and a violin sound different on the same note.',
      'Orchestration is largely the art of choosing timbres.',
    ],
    deep: 'dt.v1-02.04',
    related: ['voicing'],
  },
]

export function glossaryEntry(id: string): GlossaryEntry | undefined {
  return GLOSSARY.find((e) => e.id === id)
}
