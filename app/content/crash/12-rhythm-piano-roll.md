---
id: cc.12
number: 12
summary: Beats, bars and note lengths, shown the way your DAW shows them.
buildsOn: cc.1
---

# Rhythm in the piano roll

> [!summary]
> Notes have length as well as pitch. In this chapter you will learn the words musicians use for beats, bars, note lengths and tempo, and see each one exactly as your DAW draws it. You won't need to read rhythm off a staff: everything here is about the grid you already work in.

You have been looking at rhythm for as long as you have used a DAW. The vertical lines in the piano roll are beats and bars, and the length of each note block is its duration. This chapter just gives those things their names, so that when a lesson says "hold it for a half note at 80 BPM", you know exactly what it means.

## Beats and tempo

The **beat** is the steady pulse you tap your foot to. **Tempo** is how fast those beats go, measured in **beats per minute**, or BPM. At 60 BPM there is one beat every second. At 120 BPM there are two.

In the piano roll, each beat is one of the thinner vertical lines. Changing the tempo doesn't move the lines: it changes how fast the playhead travels across them.

## Bars and time signatures

Beats are grouped into **bars**, also called measures. The thicker vertical lines in the piano roll mark the start of each bar. How many beats are in a bar is set by the **time signature**:

- **4/4** has four beats in a bar. It is the default in almost every DAW and in most pop and film music.
- **3/4** has three beats in a bar: the lilt of a waltz.
- **6/8** groups six quick beats into two sets of three, so it swings along in twos while each beat divides in three. Think of a rolling sea, or a jig.

The first beat of each bar is usually the strongest. Count "**one**, two, three, four" with a slight lean on one, and you will feel where each bar begins.

## Note lengths

Note lengths are named by how much of a 4/4 bar they fill:

| Name | Also called | Beats in 4/4 | In the piano roll |
|---|---|---|---|
| Whole note | semibreve | 4 | fills a whole bar |
| Half note | minim | 2 | half a bar |
| Quarter note | crotchet | 1 | one beat |
| Eighth note | quaver | 1/2 | half a beat |
| Sixteenth note | semiquaver | 1/4 | a quarter of a beat |

Each length is exactly half the one above it. That is why the grid settings in your DAW are fractions like 1/4, 1/8 and 1/16: they are these same note lengths.

A **dot** after a note makes it half as long again. A dotted half note lasts three beats, and a dotted quarter lasts one and a half. A **rest** is a silence of the same lengths: the empty space between blocks in your roll.

> [!keys] At the keyboard
> Set a metronome to 72 BPM. Play C on every beat for four bars: quarter notes. Then play it on every other beat, holding each one for two beats: half notes. Then play two even notes per beat: eighth notes. Keep your releases as deliberate as your attacks. Where a note ends matters as much as where it starts, especially with orchestral samples.

## Wait mode and tempo mode

Keyline's lessons start in **wait mode**, where the falling notes stop and wait for you to play them, so you can get the notes right before worrying about time. Once you can play something cleanly, **tempo mode** keeps the music moving at a steady BPM, and grades how close to the beat you play. Always get it right in wait mode first. Timing is much easier to learn once the notes are already under your fingers.

> [!orchestra] In the orchestra
> Orchestral samples respond to note length as much as to velocity. A long note may trigger a sustain patch, while short ones trigger spiccato. Many libraries also need the note to begin a little before the beat so that the attack lands on time. When you record a string line, play the lengths you mean, and the samples will sound far more like real players.

```questions
[
  {
    "kind": "choice",
    "prompt": "How many beats does a half note last in 4/4?",
    "options": ["One", "Two", "Three", "Four"],
    "answer": 1,
    "explain": "A half note fills half of a 4/4 bar, which is two beats."
  },
  {
    "kind": "choice",
    "prompt": "At 120 BPM, how many beats are there each second?",
    "options": ["One", "Two", "Four", "Half a beat"],
    "answer": 1,
    "explain": "120 beats per minute is two beats every second."
  },
  {
    "kind": "choice",
    "prompt": "How many beats does a dotted quarter note last?",
    "options": ["One", "One and a half", "Two", "Three"],
    "answer": 1,
    "explain": "A dot adds half the note's length again. A quarter note is one beat, so a dotted quarter is one and a half."
  },
  {
    "kind": "choice",
    "prompt": "Which time signature has three beats in each bar?",
    "options": ["4/4", "3/4", "6/8", "2/2"],
    "answer": 1,
    "explain": "3/4 has three quarter-note beats in each bar, like a waltz."
  }
]
```
