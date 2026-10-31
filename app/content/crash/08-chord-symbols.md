---
id: cc.8
number: 8
summary: How to read Dm7, Cmaj7 or G7sus4 and know which keys to press.
buildsOn: cc.7
---

# Reading chord symbols

> [!summary]
> Chord symbols are the shorthand musicians use to write chords down: `Dm7`, `Cmaj7`, `G7`, `F/A`. In this chapter you will learn to read them piece by piece, so that you can turn any symbol into keys on the keyboard, and back again.

Chord symbols look like a code, but there is only a small vocabulary to learn, and it is completely regular. Every symbol is built from the same parts, read left to right: the **root**, then the **quality**, then any **additions**, and finally an optional **bass note** after a slash.

## The root and the quality

The capital letter is always the root: `D` means the chord is built on D. If nothing follows the letter, the chord is major. Then:

- `m` means minor: `Dm` is D, F, A.
- `°` or `dim` means diminished: `B°` is B, D, F.
- `+` or `aug` means augmented: `C+` is C, E, G♯.

So the shortest symbols are just the triads from chapter 7, written in one or two characters.

## Seventh chords

A **7** adds a fourth note, a seventh above the root. This is where symbols trip people up, because there are three common sevenths and the names are not quite what you would guess.

| Symbol | Say it | Notes in C | What it is |
|---|---|---|---|
| `Cmaj7` | "C major seven" | C E G B | major triad plus a major 7th |
| `C7` | "C seven" | C E G B♭ | major triad plus a minor 7th |
| `Cm7` | "C minor seven" | C E♭ G B♭ | minor triad plus a minor 7th |

The trap is `C7`. A plain 7 does not mean a major seventh. It means the minor 7th, the one that gives the chord its bluesy pull. This chord is called a **dominant seventh**, and you will see why in chapter 11. Only `maj7` gives you the major 7th.

::figure chord="Dm7" title="Dm7" caption="D minor with a minor 7th on top: D, F, A, C. This is the ii chord you will meet in chapter 9."

> [!keys] At the keyboard
> Play C major, then add B on top: that is `Cmaj7`, soft and dreamy. Now move the B down to B♭: that is `C7`, which suddenly wants to go somewhere. Finally, lower the E to E♭ as well: `Cm7`, mellow and smooth. Three chords, one finger moving at a time.

## Sus, add and other additions

- `sus4` replaces the third with the 4th: `Csus4` is C, F, G. `sus2` uses the 2nd instead: C, D, G.
- `add9` keeps the triad and adds the 9th, which is the 2nd an octave up: `Cadd9` is C, E, G plus D. On a small keyboard you can play it as C, D, E, G.
- `6` adds the 6th: `C6` is C, E, G, A.
- `5` is a power chord, root and fifth only: `C5` is C and G.

## Slash chords

A slash tells you which note to put in the bass. `C/E` means a C major chord with E as the lowest note. `F/A` is F major over an A. You will use these constantly to make bass lines move smoothly, and in chapter 10 you will see that most of them are simply inversions.

> [!orchestra] In the orchestra
> Lead sheets and sketch scores are written in chord symbols, so reading them quickly means you can sit down with a composer's sketch and start orchestrating straight away. The symbol tells you what notes are available; how you spread them across the sections is up to you.

```questions
[
  {
    "kind": "choice",
    "prompt": "What are the notes of C7?",
    "options": ["C E G B", "C E G B♭", "C E♭ G B♭", "C E♭ G B"],
    "answer": 1,
    "explain": "A plain 7 means the minor 7th, so C7 is C major plus B♭. Only Cmaj7 has B."
  },
  {
    "kind": "play",
    "prompt": "Play Dm7.",
    "notes": ["D", "F", "A", "C"],
    "explain": "D minor is D, F, A, and the minor 7th above D is C."
  },
  {
    "kind": "choice",
    "prompt": "What does C/E mean?",
    "options": [
      "A C chord or an E chord, your choice",
      "A C major chord with E as the lowest note",
      "C minor with an added E",
      "Play C, then E"
    ],
    "answer": 1,
    "explain": "The note after the slash is the bass note. C/E is C major with E at the bottom."
  },
  {
    "kind": "play",
    "prompt": "Play Gsus4.",
    "notes": ["G", "C", "D"],
    "explain": "A sus4 chord replaces the third with the 4th. The 4th above G is C, so Gsus4 is G, C, D."
  },
  {
    "kind": "choice",
    "prompt": "Which symbol gives you a major triad with a major 7th?",
    "options": ["C7", "Cm7", "Cmaj7", "C+7"],
    "answer": 2,
    "explain": "Cmaj7 is C, E, G, B: the major triad with a major 7th on top."
  }
]
```
