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
0. **A teacher's voice.** Every piece of teaching text reads like a teacher explaining to one student, never like a summary.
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
| Theory | Two reading courses: **Crash Course** (required basics, or test out) and **Deep Theory** (optional, full reference), with content adapted from the user's Obsidian vaults |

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

> Superseded by `03-curriculum-engine.md`: the course is now Acts of missions with a spiral through the keys,
> main missions, style paths and side quests. The tracks below remain as skill families for progress.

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

## 4b. Theory courses (reading side)

Playing `Dm7` is impossible if you don't know what `Dm7` or `ii7` means. Keyline has a reading side next to the
playing course: text, live diagrams and check questions, divided into chapters.

### Part 1: Crash Course (required before the playing course)
Everything needed to read the playing course's instructions. 12 short chapters (5–10 min each). Each one ends in
check questions, playable ones wherever possible. Players who already know theory take a **placement test** to skip
chapters they can prove. Chapters gate the playing course with `unlocks` (e.g. Chapter 8 unlocks Track 3).

| # | Chapter | Unlocks | Vault source |
|---|---|---|---|
| 1 | The keyboard map: note names, octaves, C3 vs C4, finding any note | Track 1 | V2 02.01–02.05 |
| 2 | Sharps, flats, half and whole steps | Track 1 | V2 02.05–02.06 |
| 3 | Intervals: the distance between two notes | Track 2 | V1 02.08, 02.11 |
| 4 | The major scale and scale degrees | Track 2 | V1 03.02–03.03 |
| 5 | Minor scales | Track 2 | V1 03.04–03.05 |
| 6 | Keys, key signatures, the circle of fifths | Track 2 Unit 2 | V1 03.20–03.22 |
| 7 | Triads: the four qualities | Track 3 | V1 04.02 |
| 8 | Reading chord symbols (`C`, `Cm`, `Dm7`, `G7`, `Cmaj7`, `C°`, `sus`, `add9`, `C/E`) | Track 3 | V1 04.10 |
| 9 | Diatonic chords and Roman numerals | Track 3 | V1 05.02–05.03 |
| 10 | Seventh chords and inversions | Track 3 Unit 3 | V1 04.03, 04.06 |
| 11 | Chord function and cadences (tonic, subdominant, dominant) | Track 4 | V1 05.04–05.05, V4 02.02 |
| 12 | Rhythm in the piano roll: beats, bars, note lengths, tempo | Track 8 | V1 06.02–06.06 (rewritten for piano roll) |

### Part 2: Deep Theory (optional, full course)
The complete reference course, adapted from the vaults. Same chapter format, its own XP, achievements and
"Scholar" mastery. Main-course lessons link to the chapter behind them ("Theory behind this").
- **Foundations**: sound, consonance, the harmonic series, timbre, temperament, intervals (V1 02)
- **Scales and Modes**: every scale and mode, choosing a scale, keys (V1 03)
- **Chords**: triads to altered chords, inversions, voicings, quartal, slash chords, the chord dictionary (V1 04, V2 04)
- **Harmony**: function, cadences, voice leading, counterpoint, pedal point, secondary dominants, modal interchange,
  Neapolitan, augmented sixths, Picardy, Andalusian, modulation, reharmonisation (V1 05)
- **Chord Roles**: what each chord in a key is *for* (V4 05)
- **The 24 Keys**: one chapter per key: scale, fingering, chords, progressions, melody (V4 03–04, V1 05.20)
- **Progressions**: the progression library (V1 05.19, V2 05)
- **Rhythm**: metre, syncopation, tuplets, polyrhythm, groove (V1 06)
- **Orchestration**: families, ranges, registers, spacing, doubling, balance, texture, piano-sketch to orchestra (V1 07)
- **Analysis**: song forms and worked analyses, including the Cinematic Lift (V1 09)
- **Reference**: interval, chord and scale formula tables, glossary (V1 10). The glossary also feeds `TheoryTerm`.

Not included: Vault 3 (Reading Music) and staff-notation figures, since Keyline is piano-roll only.

### Content pipeline
The vaults are clean, structured Markdown (`NN.MM` teaching order, "Builds on" prerequisites, typed callouts,
tables, wikilinks), so we **import rather than rewrite**:
1. A build-time importer (`app/scripts/import-theory.mjs`, run with `pnpm theory`) parses each note: frontmatter `order`, callouts → `Callout` kinds
   (`abstract` → summary, `tip` "At the keyboard" → keys, `info` "In the score" → orchestra, `info-` "Builds on" → prereq,
   `warning-` "Mentions things that come later" → later), tables, wikilinks → in-app chapter links.
2. **Figures are redrawn, not copied.** The vault PNGs are cream print-style images with their own colour scheme.
   Keyboard figures (`scalekb-*`, `rolekb-*`, `modekb-*`, `chordkb-*`, chord/scale diagrams) become live
   `KeyboardFigure` specs generated by Keyline's theory engine, so they can be heard and played along with. Non-keyboard infographics
   (circle of fifths, harmonic series, orchestra ranges) are rebuilt as themed SVGs. Staff figures are dropped or
   replaced with piano-roll equivalents.
3. **Everything is written in a teacher's voice.** The vault's "In one line" abstracts and clipped table-summary
   style read as AI summaries, so they are not imported as they are. Crash Course chapters are written fresh for absolute
   beginners, using the vault as the source of facts. Deep Theory keeps the vault's structure, facts and examples, but every
   note gets an editing pass: openings become "where we're going" introductions, summaries become explanations
   that say why, what to play and what to listen for.
4. Check questions are written per chapter (the vault's drills and exercises in V1 08 are the starting point).
5. Content ships as versioned JSON in the app. Deep Theory was copied out of the vaults into the app's own Markdown
   (`app/content/deep-chapters/`), which is now the only source: the vaults are not needed to build or edit the app.

### Everywhere-glossary
Every chord symbol, numeral and term a beginner may not know (`Dm7`, `ii7`, `vii°`, `♭VI`, `sus4`, `C/E`) is a
`TheoryTerm`: hover or focus shows how to say it, what it means, a mini keyboard and the chapter that teaches it. This
works in the play view, practice settings and the chord readout, not only in chapters.

## 5. Features

**Play view (core):** falling-note lane above an on-screen keyboard mirroring the connected range. Notes are coloured by
role (root / 3rd / 5th / extension or scale degree), and finger numbers are optional. Wait mode and tempo mode. Live hit/miss feedback for
pitch, timing, velocity and legato overlap, ghost notes from earlier passes, and a loop section. Chord name and
Roman numeral shown live as you play.

**Course map:** track and unit tree with lock, star and mastery states, plus tier-locked badges. Crash Course
chapters appear inline as "Read first" steps where they gate a unit.

**Theory:** Crash Course and Deep Theory tables of contents, a reading view (prose column, live diagrams,
on-this-page outline, check questions, previous/next) and a searchable glossary.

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
- MIDI file I/O: a minimal reader and writer of our own (`app/src/renderer/src/midi/smf.ts`); see the build plan notes
- Lesson content: typed data + exercise generators
- Packaging: electron-builder

## 7. Change log
- v0 → v1: audience broadened to all beginners; CC/mod-wheel dropped from teaching; MIDI-out demoted to optional;
  added daily budget, maximal gamification, MIDI/progression import and `.mid` export.
- v1 → v1.1: added the theory courses (Crash Course + Deep Theory) adapted from the Obsidian vaults in
  `~/Projects/music-theory-system`, the vault importer, and the everywhere-glossary.
