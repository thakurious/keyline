# Keyline: Product Scope (v1)

> Status: **scope agreed, design system next**. Changes to scope are logged at the bottom.

## 1. Vision

Keyline turns someone who **knows (or is learning) theory but can't play** into a producer who can sit at a MIDI
keyboard and confidently play the chords, voicings and melodies they hear in their head.

**Not a piano course.** No repertoire, no sight-reading, no virtuosity. Success looks like this: you open your DAW,
load a string or piano patch, and play the progression and melody you imagined accurately and intentionally.

**Audience:** absolute beginners at the keyboard (can maybe play a C scale), with orchestral and cinematic production as the
flavour and context. Not designed for one person's level.

### Principles
1. **Accuracy over speed.** Wait mode is the default. Tempo unlocks only after mastery, and accuracy always outweighs speed in scoring.
2. **Theory applied, from a producer's perspective.** Every concept ends in something you'd do in a session: a pad pass, a bass pass, a melody over a progression, an ostinato.
3. **Sound → choice.** Teach *why* to pick a note, chord or register (mood, colour, weight), not just *how* to press it.
4. **Adapts to the hardware.** The full core curriculum works on 25 keys. Larger keyboards unlock extra two-hand tracks.
5. **Mastery, not completion.** Spaced repetition brings skills back until they stick. The course spans months.
6. **Healthy pacing.** New material is time-boxed per day. Extra time goes into practice, not more new concepts.

## 2. Decisions
| Topic | Decision |
|---|---|
| Name | **Keyline** |
| Platform | Electron, cross-platform (Linux / macOS / Windows), **fully offline, single user** |
| Sound | Built-in sampler using free/CC0 instruments (piano, strings, brass, woodwinds, choir, etc.). MIDI-out to a DAW is optional and low priority. |
| Controllers | Keys + velocity are what we teach. Mod and pitch wheels are only noted for awareness. CC is not part of grading. |
| Visual direction | **Cinematic dark**: film-score atmosphere, dramatic but professional |
| Notation | **Piano roll only**, no staff notation |
| Pacing | Daily new-material budget user-configurable **20–60 min** (default 30). Over budget → nudged to Practice mode. |
| Gamification | Maximum: XP, levels, ranks, stars, mastery tiers, streaks, achievements, boss "Cues", collections |
| User content | Import MIDI files and enter chord progressions to learn/practise |
| Export | Practice/lesson takes save as `.mid` to drag into a DAW |
| Design workflow | Design System artifact → screen designs on Design canvas → code |

## 3. Keyboard adaptation

MIDI doesn't report key count, so setup **calibrates**: press the lowest key, then the highest. Known devices
(e.g. Akai MPK Mini 4 → 25 keys) get pre-filled. The app tracks octave-shift changes afterwards.

| Tier | Keys | Hands model | Unlocks |
|---|---|---|---|
| **Compact** | 25 | One hand at a time, **pass-based layering** (bass pass, then chord pass, then melody pass) | Entire core curriculum |
| **Standard** | 37–49 | LH bass/shell + RH chord or melody | Two-Hand Coordination track |
| **Full** | 61–76 | LH chords + RH melody, spread voicings | Piano Sketching track |
| **Concert** | 88 | Full register | Orchestral Reduction track |

- Each lesson declares `minKeys`, `hands` and `registerStrict`. Locked lessons show *why* ("Requires 49+ keys"). Changing keyboards re-evaluates locks.
- **Register strictness:** theory drills grade by pitch class, so octave shift is OK. Register/orchestration drills grade the exact octave.
- On Compact, wide voicings are taught as **multi-pass layering**: play the low voices, then overdub the upper ones. The play view shows the earlier passes as ghost notes.

## 4. Curriculum

Structure: **Tracks → Units → Lessons → Exercises**. Exercises are mostly **generated** from rules (key, chord set, register), so practice never runs dry.
Foundations is linear. After that, tracks open in parallel with soft prerequisites (e.g. Colour & Mood needs Diatonic Harmony Unit 1).

### Track 1: Foundations
Keyboard geography (finding any note instantly), finger numbers, hand position, octave shift, playing with even velocity,
hitting a target velocity (soft / medium / loud), note length and release accuracy, playing legato (overlap) vs detached.

### Track 2: Scales & Keys
All 12 majors → natural/harmonic/melodic minor → the modes. One-hand fingering, the key-signature "shape" on the keyboard,
scale degrees by number, circle of fifths on the keys, finding any key's tonic/dominant/subdominant instantly.

### Track 3: Diatonic Harmony
Triads in every key (I–vii°), Roman-numeral fluency ("play vi in E♭"), 7th chords, inversions, voice leading
(minimal movement between chords), common progressions, sus2/sus4/add9/6ths, slash chords and pedal bass.

### Track 4: Colour & Mood
What each chord and progression *does* emotionally. Major/minor brightness, modal colour (lydian wonder, dorian
hope, phrygian threat, mixolydian heroism), borrowed chords (iv in major, ♭VI, ♭VII), chromatic mediants (the "film" sound),
Picardy third, epic-minor loops (i–♭VI–♭III–♭VII), suspensions, pedal tones, clusters and open fifths.
Includes the **Mood Codex**, a browsable, playable library unlocked as you learn.

### Track 5: Ear → Keys
Intervals by sound, scale degrees by feel, call-and-response (hear it, play it back), find-the-note,
chord quality by ear, progression dictation, "play the melody in your head" exercises.

### Track 6: Melody
Melodies in key, chord tones vs passing tones, motifs and development (sequence, inversion, augmentation),
phrasing (question/answer), melody over a chord bed, improvising within a scale, writing a theme.

### Track 7: Voicing & Orchestral Application
Register and weight (what a chord sounds like low vs high), instrument ranges and sweet spots, close vs open voicing,
SATB/divisi string voicing via passes, octave doubling, bass lines and pedal tones, ostinatos, brass-style chords,
building a full cue in passes (bass → harmony → melody → counter-line).

### Track 8: Rhythm & Feel
Playing to a click, subdivisions, consistent timing, rhythmic ostinato patterns, holding notes for exact durations.

### Unlockable tracks
- **Two-Hand Coordination** (37+ keys)
- **Piano Sketching**: LH chords + RH melody (61+)
- **Orchestral Reduction**: full-range sketching (88)

### Daily session shape
1. **Warm-up** (~5 min): spaced-repetition review of weak or due skills
2. **Learn** (budgeted): next lesson(s)
3. **Apply** (~5 min): a short musical task using today's concept
4. When the budget is reached, new lessons pause for the day and Practice mode is suggested

## 5. Features

**Play view (core):** falling-note lane above an on-screen keyboard mirroring the connected range. Notes are coloured by
role (root / 3rd / 5th / extension or scale degree), and finger numbers are optional. Wait mode and tempo mode. Live hit/miss feedback for
pitch, timing, velocity and legato overlap, ghost notes from earlier passes, and a loop section. Chord name and
Roman numeral shown live as you play.

**Course map:** track and unit tree with lock, star and mastery states, plus tier-locked badges.

**Practice mode:** configurable drills: key, scale/mode, chord qualities, inversions, progression, register, hand,
tempo, wait/tempo mode, strictness, length, difficulty presets (Easy → Expert), saved presets, randomised "surprise me".

**Learn from your music:** import a MIDI file or type a progression (e.g. `i ♭VI ♭III ♭VII in D minor`), pick
tracks/hands, then the app splits it into practisable sections. Tier-aware: on 25 keys it splits into passes.

**Export:** any take → `.mid`.

**Progress:** mastery heatmaps (key × chord type, key × scale), accuracy trends, time practised,
lesson history, personal bests.

**Game system:**
- XP and levels; rank titles (e.g. *Listener → Copyist → Arranger → Orchestrator → Composer → Maestro*)
- 1–3 stars per lesson (accuracy-based), mastery tiers per skill (Bronze → Silver → Gold → Platinum)
- Streaks with streak-freeze; daily goal ring tied to the time budget
- Achievements across categories (consistency, accuracy, theory breadth, ear, discovery)
- **Cues**: boss challenges at the end of each unit, framed as scoring a short film moment, played in passes
- **Collections**: unlock instrument sounds and Mood Codex entries as rewards
- Weekly challenges

**Setup and settings:** MIDI device selection, calibration, latency test, audio device and instrument, daily budget,
key labels, colour-blind palette, left-hand mode.

## 6. Tech
- Electron + Vite + React + TypeScript
- Web MIDI API in the renderer (permission handler in main); event timestamps for timing grading
- Audio: Web Audio sampler with free/CC0 libraries (e.g. VSCO 2 CE orchestral, Salamander piano)
- Theory engine: `tonal` + our own grading/generation layer
- Play view: Canvas/WebGL (PixiJS) at 60fps
- State: Zustand. Persistence: SQLite (better-sqlite3) in main
- MIDI file I/O: `@tonejs/midi`
- Lesson content: typed data + exercise generators
- Packaging: electron-builder

## 7. Change log
- v0 → v1: audience broadened to all beginners; CC/mod-wheel dropped from teaching; MIDI-out demoted to optional;
  added daily budget, maximal gamification, MIDI/progression import and `.mid` export.
