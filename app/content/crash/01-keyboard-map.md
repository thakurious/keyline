---
id: cc.1
number: 1
summary: Finding any note quickly, and why the black keys come in twos and threes.
---

# The keyboard map

> [!summary]
> By the end of this chapter you will be able to put your finger on any note without counting up from the bottom of the keyboard, and you will know why your DAW and your friend's DAW might disagree about what to call middle C.

If you have spent any time in a piano roll, you already know the keyboard better than you think. The column of keys down the left side of the roll is exactly the same as the keyboard in front of you, just turned on its side. What we are going to do in this chapter is make that keyboard feel like a map you can read at a glance, rather than a row of identical keys.

## The black keys are your landmarks

Look down at your keyboard. The white keys all look the same, so on their own they give you nothing to hold on to. The black keys are different: they come in groups, first a group of two, then a group of three, then two again, then three, all the way along.

Those groups are the landmarks. Every note on the keyboard sits in the same place relative to them, so once you know where a note lives next to the groups, you can find it anywhere.

::figure notes="C C# D D# E F F# G G# A A# B C" title="One octave" caption="The pattern of two black keys, then three, repeats all the way along the keyboard."

## The seven note names

The white keys are named with the first seven letters of the alphabet: A, B, C, D, E, F and G. After G the letters start again at A. Musicians nearly always start counting from C, so that is where we will start too.

**C** is the white key just to the left of a group of two black keys. Find every C on your keyboard now: on a 25-key controller there are three of them, and on a full piano there are eight. From C, the white keys go up D, E, F, G, A, B, and then you are back at the next C.

Two more anchors make everything else quick to find:

- **D** sits between the two black keys of the pair.
- **F** is the white key just to the left of a group of three black keys.

With C, D and F as anchors, every other white key is at most one step away from one of them. E is just above D. G and A sit inside the group of three. B is the last white key before the next C.

> [!keys] At the keyboard
> Play every C on your keyboard, from the bottom to the top. Then every F. Then every D. Say the name out loud each time. It feels slow the first time, but after a few rounds your eyes will go straight to the right place without you counting anything.

## Octaves

From one C up to the next C is called an **octave**. The two notes sound like the same note, one higher and one lower, which is why they share a name. Play them together and listen: they blend so well that they almost sound like one note.

To tell the Cs apart, we number them. The C in the middle of a full piano is called **middle C**, and in your DAW it is MIDI note 60. This is where things get confusing: not everyone gives it the same number. Most DAWs, including Ableton Live and Logic, call it **C3**. Scientific pitch notation, used in most theory books, calls it **C4**. FL Studio calls it C5. They all mean the same key.

Keyline lets you choose which convention to show, in Settings. Pick the one your DAW uses, so that the names you see here match the names in your piano roll.

> [!orchestra] In the orchestra
> Orchestral libraries are usually mapped so that each instrument sits in its real range, which means the lowest notes of a double bass and the highest notes of a piccolo are many octaves apart. When a library's manual says "range C1 to C4", check which middle C it assumes before you trust the numbers.

## The keyboard you actually have

A 25-key controller covers two octaves and a note: C to C to C. That is fewer keys than a piano, but it is not a smaller instrument. The octave buttons shift the whole keyboard up or down, so every note on the piano is still within reach. Keyline always tells you when an exercise needs a different octave and shows you which way to press.

```questions
[
  {
    "kind": "choice",
    "prompt": "Which white key sits just to the left of a group of two black keys?",
    "options": ["C", "D", "F", "A"],
    "answer": 0,
    "explain": "C is the white key just before the pair of black keys. F is in the same place next to the group of three."
  },
  {
    "kind": "play",
    "prompt": "Play any D on your keyboard.",
    "notes": ["D"],
    "explain": "D is the white key sitting between the two black keys of the pair."
  },
  {
    "kind": "play",
    "prompt": "Play an F.",
    "notes": ["F"],
    "explain": "F is the white key just to the left of the group of three black keys."
  },
  {
    "kind": "choice",
    "prompt": "Your DAW calls middle C 'C3', and a theory book calls it 'C4'. Which is right?",
    "options": ["C3", "C4", "Both: they are two names for MIDI note 60", "Neither"],
    "answer": 2,
    "explain": "It is the same key, MIDI note 60. Different programs simply number the octaves from a different starting point."
  }
]
```
