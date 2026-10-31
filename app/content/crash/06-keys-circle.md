---
id: cc.6
number: 6
summary: How the twelve keys are related, and which ones are close neighbours.
buildsOn: cc.4, cc.5
---

# Keys and the circle of fifths

> [!summary]
> A key is a home note plus the scale built on it. In this chapter you will learn how many sharps or flats each key has, why, and how the circle of fifths arranges all twenty-four keys so that neighbours sound close. When you move a cue up a key for a brighter climax, this is the map you are using.

When a musician says a piece is "in D major", they mean two things at once. The music keeps returning to D as its home, and most of its notes come from the D major scale. That combination of a home note and a scale is a **key**.

## Key signatures

Every major key has its own set of black keys. C major has none. G major has one sharp, F♯. D major has two, F♯ and C♯. F major has one flat, B♭. The set of sharps or flats a key uses is called its **key signature**.

The sharps always arrive in the same order, and so do the flats:

- Sharps: F♯, C♯, G♯, D♯, A♯, E♯, B♯
- Flats: B♭, E♭, A♭, D♭, G♭, C♭, F♭

A key with three sharps always has the first three of that list: F♯, C♯ and G♯. That key is A major. A key never mixes sharps and flats.

## The circle of fifths

Here is the remarkable part. Start at C, with no sharps, and go up a perfect fifth to G: one sharp. Up another fifth to D: two sharps. Then A with three, E with four, B with five. Every step of a fifth adds exactly one sharp.

Go the other way, down a fifth from C to F, and you get one flat. Down again to B♭: two flats. Then E♭, A♭, D♭, each adding one more flat. Eventually the two directions meet at the bottom, at F♯ and G♭, which are the same key with two spellings.

Draw that as a circle and you have the **circle of fifths**. Keys next to each other share all but one note, so moving between them sounds smooth. Keys on opposite sides share very few notes, so moving between them sounds dramatic.

::figure circle="true" title="The circle of fifths" caption="Clockwise adds a sharp, anticlockwise adds a flat. Each major key's relative minor sits just inside it."

> [!keys] At the keyboard
> Play the C major chord, then G major, then D major, going clockwise round the circle. Each chord shares notes with the one before, so the sequence sounds connected. Now jump straight from C to F♯. That sudden lift, or lurch, is the sound of crossing the circle.

## Minor keys on the circle

Each minor key shares its signature with its relative major, from chapter 5. A minor has no sharps or flats, like C major. E minor has one sharp, like G major. So the circle has two rings: the majors outside, and their relative minors inside.

> [!orchestra] In the orchestra
> Strings tend to sound richest in sharp keys like D and A, where their open strings ring along. Brass and woodwinds are usually happier in flat keys like B♭ and E♭. When a cue feels a little dull, sometimes the right fix is simply a different key.

## Keyline and the circle

The playing course uses the circle to decide the order you learn keys in. You start with C, G and F and their relative minors, because they are close to home, and work outwards ring by ring. By the time you reach the far side of the circle, you will have played every chord shape it needs.

```questions
[
  {
    "kind": "choice",
    "prompt": "How many sharps does D major have?",
    "options": ["One", "Two", "Three", "None"],
    "answer": 1,
    "explain": "D is two fifths above C (C to G to D), so it has two sharps: F♯ and C♯."
  },
  {
    "kind": "choice",
    "prompt": "Which key has one flat?",
    "options": ["G major", "B♭ major", "F major", "E major"],
    "answer": 2,
    "explain": "F is a fifth below C, so it has one flat, B♭."
  },
  {
    "kind": "choice",
    "prompt": "Which minor key shares its key signature with G major?",
    "options": ["G minor", "E minor", "D minor", "B minor"],
    "answer": 1,
    "explain": "E minor is the relative minor of G major, so both have one sharp, F♯."
  },
  {
    "kind": "play",
    "prompt": "Play the two sharps of D major together.",
    "notes": ["F#", "C#"],
    "explain": "D major's sharps are F♯ and C♯, the first two of the order of sharps."
  }
]
```
