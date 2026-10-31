---
id: cc.10
number: 10
summary: Adding a fourth note for a richer sound, and moving between chords smoothly.
buildsOn: cc.8, cc.9
---

# Seventh chords and inversions

> [!summary]
> In this chapter you will add a fourth note to the chords of a key, which is where the richer sound of film and pop harmony comes from. Then you will learn to turn a chord upside down, so that your hand moves as little as possible from one chord to the next. That second skill is what separates playing chords from playing a progression.

## The sevenths of a key

In chapter 9 you built a triad on each note of the scale by taking every other note. Keep going one note further and you get a seventh chord on each degree. In C major, on C you get C, E, G, B; on D you get D, F, A, C; and so on.

The seven seventh chords of a major key always come out the same way:

| Numeral | In C | Kind |
|---|---|---|
| Imaj7 | `Cmaj7` | major seventh |
| ii7 | `Dm7` | minor seventh |
| iii7 | `Em7` | minor seventh |
| IVmaj7 | `Fmaj7` | major seventh |
| V7 | `G7` | dominant seventh |
| vi7 | `Am7` | minor seventh |
| viiø7 | `Bm7♭5` | half-diminished |

Only one chord gets the dominant seventh, the bluesy one from chapter 8, and that is V. This is the strongest pull towards home in the whole key, and it is why V7 to I is the most common ending in Western music.

::figure progression="ii7-V7-Imaj7" key="C" title="ii7, V7, Imaj7 in C" caption="The two–five–one. Listen to how G7 leans into Cmaj7."

## Inversions

So far every chord has had its root at the bottom. That is called **root position**. But you can rearrange the same notes so that another one is lowest:

- **Root position**: root at the bottom. C, E, G.
- **First inversion**: the third at the bottom. E, G, C.
- **Second inversion**: the fifth at the bottom. G, C, E.

It is still a C major chord, with the same three notes, just stacked differently. Seventh chords have a third inversion too, with the seventh at the bottom.

::figure chord="C" inversion="1" title="C major, first inversion" caption="E is now the lowest note. Same chord, different shape."

In Roman numerals an inversion is shown with small numbers after the numeral. You will see `I6` for a first inversion and `I64` for a second inversion. Chord symbols show it with a slash instead: first-inversion C is `C/E`.

## Why inversions matter: smooth movement

Play C major in root position, then F major in root position. Your whole hand jumps. Now play C major, then F major in second inversion: C, F, A. Two of your fingers barely moved, and the C stayed exactly where it was.

That is the point of inversions. When you move from one chord to the next, keep any notes the two chords share, and move the others to the nearest note available. This is called **voice leading**, and it is the reason a progression played by a good keyboard player sounds smooth instead of jumpy.

> [!keys] At the keyboard
> Play C, F, G, C (I–IV–V–I) all in root position, and notice how far your hand travels. Then play it like this: C (C E G), F in second inversion (C F A), G in first inversion (B D G), and C again (C E G). Your hand hardly moves at all. That is voice leading, and the playing course uses it from Act II onward.

> [!orchestra] In the orchestra
> Good voice leading is what makes a string section sound like a group of singers rather than a block of sound. Each player moves the shortest distance to their next note. If your piano voicing moves smoothly, the parts you hand out to each section will be smooth too.

```questions
[
  {
    "kind": "choice",
    "prompt": "Which chord in a major key is a dominant seventh?",
    "options": ["Imaj7", "ii7", "IVmaj7", "V7"],
    "answer": 3,
    "explain": "Only V has a major triad with a minor 7th, which is the dominant seventh sound."
  },
  {
    "kind": "play",
    "prompt": "Play G7.",
    "notes": ["G", "B", "D", "F"],
    "explain": "G major is G, B, D, and the minor 7th above G is F. G7 is the V7 chord of C major."
  },
  {
    "kind": "choice",
    "prompt": "In first inversion, which note of the chord is at the bottom?",
    "options": ["The root", "The third", "The fifth", "The seventh"],
    "answer": 1,
    "explain": "First inversion puts the third at the bottom. Second inversion puts the fifth there."
  },
  {
    "kind": "play",
    "prompt": "Play an F major chord in second inversion, with C as the lowest note.",
    "notes": ["C", "F", "A"],
    "explain": "F major is F, A, C. In second inversion the fifth, C, goes to the bottom: C, F, A.",
    "exact": false
  },
  {
    "kind": "choice",
    "prompt": "Why do keyboard players use inversions when moving between chords?",
    "options": [
      "To make the chords louder",
      "To change which key they are in",
      "So the hand moves as little as possible and the progression sounds smooth",
      "Because root position is not allowed"
    ],
    "answer": 2,
    "explain": "Inversions let you keep shared notes still and move the others a short way. That smooth movement is voice leading."
  }
]
```
