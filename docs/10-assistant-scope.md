# Keyline: the Assistant, scoped

Status: scope and plan, 2026-11-19. Nothing here is built yet. This comes **before** everything in the retention and
learning-curve review (progressive reveal, Jam Room, one-button sessions and the rest), which follows once the Assistant ships.

The brief, in your words: a Scaler 3 replacement inside Keyline. It generates chord progressions, melodies,
counter-melodies and embellishments, with every kind of variation under them (voicing, length, changes inside one
progression), and it must be **very simple to use**. A huge, highly customisable library of progressions, orchestral and
cinematic first. Whole pieces you can play yourself, and send to a DAW as MIDI through a plugin. It unlocks once the course
is substantially done. And above all: **the music must be genuinely unique and good**, not the samey sections the film
composer writes today.

## 0. What this is and is not

- **Is:** a songwriting desk. You get a whole sketch (sections, chords, melody, counter-line, bass, accompaniment) in one
  click, then shape it by swapping, varying, locking and regenerating any part of it, hear it on the built-in orchestra, play
  it on your keyboard, and send it to the DAW.
- **Is not:** a DAW. No audio tracks, mixing, automation or plugin hosting. A piano-roll editor is limited to small fixes;
  real editing happens in the DAW the MIDI goes to. This keeps it simple, and it is the line Scaler also draws in practice.
- **Not a new engine.** It is the music engine from `09-music-engine-scope.md`, opened up so that every stage can be
  re-run alone, with alternatives, around what you have locked. Films, Cues and practice pieces get the improvements for free.

## 1. What Scaler 3 does (the bar to meet)

From the maker's product page and reviews (links at the end), grouped by what a user is doing:

| Job | Scaler 3 | Keep in Keyline? |
|---|---|---|
| **Find a progression** | 1,000+ chord sets by mood, genre and artist; detection of chords and key from MIDI or audio | Yes: a cinematic library first, plus a generator; detection from what you *play* (MIDI only) |
| **Build and change chords** | Sequencer with suggestions (diatonic, borrowed, "adventurous"); Colours page with substitutions, extensions, inversions, parallel and negative harmony; modulation suggestions (secondary keys, modal interchange, mediants, neo-Riemannian) | Yes, simplified into "swap" lists sorted by what they do to the mood |
| **Voicing** | Five modes (dynamic, inversion, open, guitar, drop); voice grouping; range shaping; divisi to separate instruments | Yes, with orchestral voicings (strings divisi, brass, choir) instead of guitar |
| **Turn chords into parts** | ~900 "Motions": melodies, arpeggios, basslines, phrases, with density, range and variation controls | Yes, but generated and fitted, not only a fixed list, and with **real melodies and counter-melodies** |
| **Arrange** | Timeline with chord, melody, bass and phrase lanes; Scenes for sections | Yes: sections and lanes |
| **Perform** | Bind (one finger plays chords, melodies, arpeggios); Keys Lock (only scale notes); Multi-Bind live looping | Yes: one-finger chords and scale lock, plus Keyline's own: practise any part in the lane |
| **To the DAW** | VST/VST3/AU/AAX plugin with MIDI out, host sync, drag MIDI; Live Sync between instances | Yes: a thin plugin (section 7) and drag-out |
| **Sound** | 50 internal sounds, hosts third-party instruments | Built-in orchestra for listening; no hosting (the DAW has your libraries) |

Where we can beat it: Scaler's Motions are **fixed patterns laid over chords**, so its melodies are generic; it does not write
a *theme* that develops across sections, a counter-melody that answers the tune, or an arrangement for an orchestra.
Keyline's engine already writes themes and arranges for chosen instruments. Its weakness, sameness, is the work of this plan.

## 2. Why the music sounds the same today (read from the code)

Every cause below is in `engine/music/` and `content/styles/`, and each one has a fix in section 4.

1. **A tiny harmonic vocabulary.** The cinematic pack borrows `PROGRESSIONS` from `engine/compose/fantasy.ts`: **28
   four-bar loops** in total across four mode families, all diatonic triads (with a few modal chords), one chord per bar.
2. **Every section has the same harmonic skeleton.** `harmony.ts` builds an eight-bar section as loop + loop; bar 5 is
   forced to the tonic and bars 7 and 8 are forced to a two-chord cadence. So every section starts the same way, turns at
   the same place and ends the same way, whatever its role.
3. **No harmonic rhythm.** Always a chord a bar (with one sus4 split before a cadence). No held chords over two bars, no
   two chords in a bar, no harmonic rhythm that speeds up into a climax, no pedal, no modulation (the "lift" option moves
   the whole section up and nothing else).
4. **One melody template.** `melody.ts` writes every statement section to the same eight-bar plan (hook, echo, varied hook,
   half close, hook, peak, run down, cadence) from a **one-bar hook**. A development section only quickens and climbs.
5. **The critic rewards safety.** Chord tones on strong beats measure about 100%, and 48 candidates are ranked to keep the
   single best on the metrics, which pulls every tune towards the average. Cinematic melody *lives* on the notes that are
   not chord tones on the beat: appoggiaturas, suspensions, the leap to the 9th.
6. **Texture does not change between sections.** A scene's band is fixed (`parts` in `cinematic.ts`); a section changes
   only by energy gating a few parts in or out. There are 20 accompaniment figures across all styles.
7. **Form is fixed.** Sections are four or eight bars, 4/4 only, no phrase extensions, no transitions (pickups, swells,
   risers, a held breath), no change of tempo or metre.
8. **Nothing measures sameness.** No metric compares section with section, or this piece with the last ten.

In short, the engine is careful and correct, and that is exactly why it is dull: it has rules for what is *allowed* and
nothing that asks for *contrast, surprise or development*.

## 3. Principles

1. **One click to something good, then shape it.** A whole sketch comes first; every control after that is optional.
2. **Verbs, not settings.** "Darker", "more movement", "another melody", "simpler", not a page of sliders. Each verb is an
   operation the engine knows how to do, with a one-line reason ("♭VI: the darker turn").
3. **Always alternatives.** Any part can show 4 to 6 alternatives to audition and pick from. The user is the final critic,
   which answers "memorable cannot be measured" (09 §6) in the only honest way.
4. **Lock and regenerate.** Anything can be locked; regenerating writes *around* what is locked (new chords under a kept
   melody, a new melody over kept chords).
5. **Contrast is designed, not hoped for.** Sections are planned to differ, returns are planned to recall and vary.
6. **Nothing unplayable leaves the app**, for the chosen instruments (the capability model and `repair` already exist).
7. **Teacher's voice and theory stay visible but quiet.** Every chord has its numeral and its "why"; the learning app
   shows through, never in the way.

## 4. The engine, version 2: making the music genuinely varied

### 4.1 Harmony: devices and journeys instead of loops

Replace "pick two loops" with **harmonic devices**: small, named, parameterised generators, each a real technique of film
and concert music, that a section strings together along a **journey** (where it starts, where it goes, how it arrives).

Devices (each one is data plus a function, tested for voice leading and spelling):

| Family | Devices |
|---|---|
| Loops and vamps | The existing loops, kept for ostinato-driven sections; plus two-chord vamps (i–♭VI, I–♭VII, i–iv) |
| Mediants | Chromatic mediants (I–♭VI, I–III, I–♭III, I–VI); "hero" mediant pairs; minor-key mediants (i–♭vi) |
| Neo-Riemannian | P, L and R moves and chains (PL, LP, the hexatonic cycle): wonder and mystery that belong to no key |
| Pedal | Changing chords over a held tonic or dominant bass; upper-structure triads over a pedal; a pedal climb |
| Lines | Line clichés (i, i(maj7), i7, i6; I, I+, I6, I7); the lament bass; the chromatic descent (passus duriusculus) |
| Sequences | Descending fifths, ascending 5–6 (the classic build), descending thirds, Monte and Fonte |
| Planing | Parallel triads or open fifths moving by step (epic and fantasy) |
| Mixture | iv, ♭VI, ♭VII, ♭III in major; Lydian II; Dorian IV; Phrygian ♭II; the minor plagal IV–iv–I; the Picardy third |
| Tension | Minor-major seventh, diminished passing chords, the augmented triad, tritone-related pairs, clusters, sus chains |
| Cadences | Perfect, plagal, half, deceptive (to vi or to ♭VI, the cinematic lift), the "Neapolitan" approach, unresolved endings |
| Key moves | Up a step or a minor third for the last section, common-tone moves to a mediant key, pivot chords, a direct cut |

A **journey** is a short plan per section, generated with weights from the style and mood: *establish* (prolong home,
often over a pedal), *depart* (a device that moves away), *intensify* (a sequence, faster harmonic rhythm, rising bass),
*arrive* (a cadence of the kind the section asks for, or deliberately not). This follows the prolongation and preparation
idea in the harmony grammars cited in 09 §2, and produces sections that are coherent *and* different from each other.

**Harmonic rhythm becomes a choice of its own:** a chord per two bars, per bar, two per bar, anticipated (pushed ahead of
the beat), and *accelerating into a climax*, one of the most effective cinematic moves and absent today.

**Every chord can be voiced** by a voicing engine (section 4.4), so the same progression can sound like a hymn, a string
pad, a brass chorale or a piano ballad.

### 4.2 Melody: more forms, more expression, more than one idea

- **Motifs of one or two bars**, and **two themes per piece**: a primary theme and a contrasting secondary idea derived
  from it (inverted contour, longer notes if the first is busy, a different rhythm cell). Today there is one one-bar hook.
- **Phrase forms** chosen per section: sentence (2+2+4), period (4+4), barform (AAB), long line (through-composed),
  call and response between two instruments; phrase lengths of 4, 6, 8 and 12 bars, with extensions and elisions.
- **Expressive non-chord tones by plan:** appoggiaturas and suspensions on chosen strong beats (the "sigh"), anticipations
  into cadences, leaps to 9ths and 11ths over the chord. The strong-beat chord-tone target drops from ~100% to a band
  (for example 65 to 85%, by style), and the departures are placed, not random.
- **A vocabulary of cinematic gestures:** the heroic rising fifth or sixth, the yearning minor sixth, dotted marching
  rhythms, triplet pick-ups, a held note while the harmony moves under it (the pedal-note melody), a melody that walks
  the chord extensions.
- **Climax planned across the whole piece**, not per section: one highest note, placed near the golden section of the
  piece or at the last return.

### 4.3 Parts: counter-melodies, bass lines, accompaniment and embellishment

- **Counter-melody** written *against* the tune with counterpoint rules: it moves when the tune holds (rhythmic
  complement), contrary motion at cadences, parallel thirds and sixths for passages, its own register, no parallel fifths
  or octaves with the tune or the bass.
- **Bass lines** as their own melodic line: roots, inversions for a stepwise line, pedals, a walking line, a line cliché,
  octave pulses.
- **Accompaniment ("motions")** grows from 20 figures to a library of about 150 orchestral ones, parameterised by density,
  register and rhythm: string ostinati (8ths, 16ths, galloping, tremolo swells), arpeggios (harp, piano, celesta), brass
  rhythms and stabs, choir pads and "ah" swells, woodwind runs, timpani and low percussion patterns, piano ostinati in the
  minimalist film style.
- **Embellishment** as its own layer: grace notes, turns, mordents, trills (as articulations), scale runs into a downbeat,
  harp glissandi, a pick-up into each section, an echo of the motif in another instrument, octave doubling at the climax.
- **Transitions** between sections: swells, risers, a fill, a held breath, a drop to silence before the return.

### 4.4 Voicing engine

One function voices a chord for a target: close, open, spread, drop 2, drop 3, a fixed top note (to follow the melody),
shells, quartal, cluster, and orchestral voicings: strings in four or five parts with divisi, a brass chorale, a choir in
SATB, piano in two hands. It voice-leads from the previous chord unless told not to, keeps within each instrument's range,
and can **split a voicing across instruments** (Scaler's "divisi"), which the arranger already half does.

### 4.5 Form and contrast: the fix for "every section sounds the same"

The planner gives each section a **profile**: device, harmonic rhythm, phrase form, texture recipe, register band,
density, rhythmic subdivision and dynamic. Then two rules:

- **Contrast rule:** adjacent sections must differ in at least three of those dimensions (a choice weighted by the style).
- **Return rule:** a returning section (A after B) keeps the theme and most of the harmony, and must change at least two of
  orchestration, register (an octave up), one to three reharmonised chords, a new counter-melody, a busier accompaniment.

Energy stops being only loudness: it drives density, register spread, subdivision, how many parts play and how fast the
harmony moves. Metre opens to 3/4, 6/8 and 5/4 where the style allows; endings can broaden (a ritardando, a held last chord).

### 4.6 The critic, retuned to ask for interest

Keep the hard checks (playability, voice-leading faults). Change the soft scores:

- **Section similarity**, measured on harmony (chord n-grams), rhythm, contour and texture: contrasting sections must fall
  below a threshold, returns inside a band (recognisable but not identical).
- **A surprise budget:** count of choices that are unlikely under the style's own model. The **Boldness** control (Safe,
  Interesting, Bold) sets the band. Too few is dull, too many is random.
- **Diverse candidates, not one winner:** keep the best *and* the most different of the good ones (a maximal-marginal-
  relevance pick), because the Assistant shows alternatives.
- **History:** do not offer a progression, hook rhythm or texture the user has just heard in this sketch or the last few.

### 4.7 Learning from you

Every keep, skip, lock and "another" in the Assistant is a small rating. A local **taste profile** nudges device and figure
weights towards what you keep (bounded, so it never narrows into one sound, and resettable). Together with the
development listening tool (09 §6), this is how "good" gets tuned without a corpus.

**On a learned model** (09 decision 5, still open): not yet. A step towards it costs little: a small transition model
(n-grams over devices and chords) trained only on **our own curated library** (section 5), used as one more proposer.
That needs no licensed data. A neural proposer stays a later experiment if the ratings show the rules have hit a ceiling.

## 5. The library: a huge, orchestral-first set of progressions

Three layers, so "a whole ton" is real without thousands of hand-typed entries of uneven quality:

1. **Curated progressions, about 500 at launch**, written as data (numerals or chord symbols, harmonic rhythm, suggested
   voicing and register, mood and scene tags, the devices used, one line of why it works). Grouped by:
   - **Scene:** heroic, wonder, mystery, dread, grief, longing, romance, adventure, chase, battle, triumph, home, sacred,
     ancient, space, underwater, winter, dawn, ending.
   - **Technique:** mediants, pedal climbs, line clichés, lament basses, epic minor, Lydian lifts, planing, mixture, sequences.
   - **Shape:** loops (2, 4, 8 chords), phrases with a cadence, builds, endings, transitions, modulations.
2. **Generated progressions, without limit**, from the devices and journeys, each labelled with what it used, so a
   generated one can be saved to "My progressions" like any other.
3. **Variations of any progression**: substitutions, harmonic rhythm, voicing, key, mode, pedal, extension level. This
   multiplies each entry many times and is where most of the customisation lives.

Names describe the music ("The Long Ridge: I–III–IV–iv"), not real films or living composers, to stay clear of trademark
and passing-off questions (progressions themselves are not protected). Every entry is checked by tests (parses, spells
correctly in its key, voice-leads) and **every one is meant to be heard by you** in batches through the listening tool
before it ships. Authoring is the real cost; I can draft them from theory, but your ear decides.

The same three layers apply to **motions** (accompaniment figures) and to **melodic gestures**.

## 6. The product: what you see and do

Working name: **the Assistant**; the page itself could be the **Writing Room** (to decide). One page, three areas.

```
┌ Brief ──────────────────────────────────────────────────────────────────────────────┐
│ Scene: Wonder ▾   Key: D Lydian ▾   Tempo 76   Metre 4/4   Length 1:30   Safe·[Interesting]·Bold   [Write it] │
├ Sections ───────────────────────────────────────────────────────────────────────────┤
│ [Intro: pedal]  [Theme: mediants]  [Build: 5–6 rise]  [Climax: lift to E]  [Outro] + │
├ Lanes (for the selected section, or the whole piece) ───────────────────────────────┤
│ Chords   │ D   │ B♭  │ G/B │ Gm/B♭ │ D …     🔒 ↻ ⇆  ⠿ (drag to DAW)               │
│ Melody   │ ▁▃▅▇▅▃ …                         Flute     🔒 ↻ ⇆  ⠿                      │
│ Counter  │ …                                Violas    🔒 ↻ ⇆  ⠿                      │
│ Bass     │ …                                Cellos    🔒 ↻ ⇆  ⠿                      │
│ Motion   │ harp arpeggio, 8ths              Harp      🔒 ↻ ⇆  ⠿                      │
│ Colour   │ celesta echoes, runs             Celesta   🔒 ↻ ⇆  ⠿                      │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

- **Write it** produces a whole sketch from the brief. **Browse** (a drawer) is the library: filter by scene, technique,
  shape; hover to hear in the chosen instruments; "Use" drops it into the selected section; "More like this".
- **Lanes** each have lock, regenerate (↻), alternatives (⇆, a strip of 4 to 6 to audition and pick) and a drag handle.
- **A chord** opens a small panel: *Swap for* (grouped Safe, Colourful, Bold, each with its one-line why, heard on hover),
  voicing chips (close, open, spread, drop 2, strings, brass, choir, cluster), inversion, extension, length (drag its edge),
  split in two, add a passing chord, put a pedal under it.
- **Verbs per lane**, a short row of buttons: chords (Darker, Brighter, More movement, Simpler, Reharmonise, Lift, Pedal,
  Make it loop); melody (Another, Simpler, More rhythm, Higher peak, Longer notes, Embellish, Answer it); motion
  (Busier, Calmer, Another figure).
- **Sections** can be added, duplicated, reordered and resized; each block shows its device so you can see why it sounds
  the way it does. "Vary this section" makes a return of it by the return rule.
- **Ensemble:** the existing instrument picker and arranger; lanes go to the chosen instruments.
- **Play it yourself:** *One-finger chords* (each white key plays a chord of the section, Scaler's Bind), *scale lock*
  (wrong notes snap into the key) for jamming over the sketch, *Play it in* (record your own chords or melody into a lane;
  chords you play are recognised, and the engine builds around them), and **Practise this** on any lane, which opens it in
  the play view: the bridge between the Assistant and the course.
- **History:** unlimited undo, and snapshots to compare two versions side by side (Scaler's Sketch Pad).
- **Export:** drag a lane, a section or the whole piece to the DAW; save a multi-track `.mid` (one track and channel per
  lane, tempo and metre maps, section markers, chord names as text events); and the plugin (section 7).

**Kept simple by:** one brief bar, verbs instead of settings, everything else in panels that open on demand, and the
progressive reveal from the learning-curve review applied inside the page (first visit: Write it, the chord lane and
export; lanes, verbs and Browse appear as they are first useful).

## 7. Getting the MIDI into the DAW

Three routes, from cheapest to fullest. Ship them in this order.

1. **Drag and drop.** Electron can start an operating-system drag of a file (`webContents.startDrag`). Dragging a lane or
   the whole piece writes a temporary `.mid` and DAWs accept it as a clip. No plugin, works everywhere, and it is how most
   people use Scaler's output anyway.
2. **A virtual MIDI port from Keyline** ("Keyline Out"), for playing the sketch live into a DAW track. Linux and macOS can
   create virtual ports (ALSA and CoreMIDI, through a small native module). Windows gained built-in app-to-app loopback
   with Windows MIDI Services in 2026 (Windows 11 24H2 and later); older systems need loopMIDI. No tempo sync: the DAW
   records what Keyline plays.
3. **Keyline Bridge, a thin plugin.** A MIDI-out plugin placed on a DAW track. It holds no music engine: it connects to the
   running app over a local socket, receives the sketch, and **plays it in sync with the host's transport** (tempo,
   position, loop), so the sketch sits on the DAW's timeline. Each instance chooses which lane it plays (Chords, Melody,
   Counter...), which avoids Ableton merging every channel from one plugin into one MIDI stream (a known Scaler 3 problem).
   The plugin also offers drag-out from its own small window and an "Open in Keyline" button.
   - **Formats:** VST3 and CLAP first, then AU for Logic. The VST 3 SDK moved to the MIT licence with version 3.8
     (October 2025), and CLAP is MIT, so there is no licence obstacle. In Ableton, the MIDI output of a VST3 plugin can be
     routed to another track; **AU plugins cannot send MIDI to other tracks in Ableton**, so VST3 is the format there.
   - **Toolkit:** JUCE (all formats including AU, mature MIDI and host sync; free tier or commercial licence) or iPlug2
     (permissive licence, VST3/AU/CLAP). To decide with you; I lean JUCE for reliability across hosts.
   - It is a **separate native project** (C++), built and tested apart from the Electron app. Testing in real DAWs needs
     you on your DAWs and operating systems.

**The data contract** between the app and the plugin (and the `.mid` writer) is the sketch's realised score: lanes of
notes with channel, instrument name, articulation as key switches or CC where the user maps them, tempo and metre maps,
section markers. It is fixed in phase A1, so the plugin can be built in parallel.

## 8. How a sketch is stored

Unlike films (09 §9: recomposed from a seed), **a sketch stores its realised notes**, because users edit it. Each lane
segment records where it came from: `generated(spec, seed, engineVersion)`, `library(id)`, `played` or `edited`, plus
its lock. Regenerating uses the recorded spec with a new seed and the locked material as constraints. Engine updates
never change a saved sketch; they only change what the next "another" produces. Sketches live in SQLite, in the backup,
and can be exported and imported as files.

## 9. Unlocking

You asked for it to unlock once the course is substantially done. It will be **built ungated behind a developer switch**
first, so you can use it while it grows. For release, a suggestion in the spirit of the progressive reveal: let the
Assistant **open in stages** as the course earns them (chords and the library after Act II, voicings and colour after
Act IV, melody, counter-lines and orchestration after Act V), with a placement test for people who already produce. A
learner gets a taste early, which is itself a strong reason to keep going. Your call; the gate is one rule in `unlock.ts`.

## 10. Phasing

Sizes are relative (S, M, L, XL). Each phase ends with lint, typecheck, tests, a build, the app driven end to end, and a
**listening batch for you** whenever the sound changes.

| Phase | Contents | Size | Done when |
|---|---|---|---|
| **A0 Harmony v2** | Devices and journeys; harmonic rhythm; the voicing engine; the library format and the first ~150 curated progressions; section-similarity and surprise metrics; listening tool updated for batches of progressions | L | You rate a batch as clearly more varied and better than today's; similarity metrics show sections differ |
| **A1 The Assistant, chords** | The page, brief bar, sections, chord lane; swaps, voicings, lengths, splits, pedals, verbs; Browse; audition; undo and snapshots; save sketches; drag-out and multi-track `.mid`; the data contract | L | You can build a progression you would use in a session and drag it into your DAW in under two minutes |
| **A2 Melody v2 and lanes** | Two themes, phrase forms, planned expression, gestures; counter-melody, bass line, motions and embellishment lanes; lock and regenerate in both directions (melody over chords, chords under a melody); alternatives strips | XL | A batch of melodies you rate as memorable more often than today; locks always hold |
| **A3 Whole pieces** | Section profiles and the contrast and return rules; transitions; key moves; metre and endings; arranger for the chosen ensemble across the new lanes | L | Pieces whose sections you hear as different and whose returns you hear as returns; fuzzing over ensembles passes |
| **A4 To the DAW, live** | Keyline Out virtual port; Keyline Bridge plugin (VST3 and CLAP, then AU) with host sync and a lane per instance | L | A sketch plays in time with your DAW's transport on your system; one instance per lane in Ableton, Bitwig or Reaper |
| **A5 Play it** | One-finger chords, scale lock, Play it in with chord recognition, harmonise your melody, Practise this; humanising on export (optional) | M | You can play a sketch's chords with one finger and record your own melody into it |
| **A6 Depth** | Library to ~500 progressions, ~150 motions, gestures; taste profile; the unlock rules | L | Library reviewed by ear; taste profile measurably changes what is offered |

A4's plugin can start in parallel once A1 fixes the data contract.

## 11. Testing and quality

- Property tests over thousands of seeds for every device, voicing and lane: spelling in the key, voice-leading faults,
  playability for the chosen instruments, locks never violated, determinism for the same seed.
- Metric bands per style for similarity, surprise, strong-beat chord tones and density, so a change that makes things
  samey again fails a test.
- Performance: an alternatives strip (6 candidates of one lane) in under 200 ms in a worker; a whole sketch in under a second.
- Round trip: a sketch exported to `.mid` and read back with the existing reader gives the same notes.
- The plugin: a host test harness (Reaper is scriptable) for transport sync, plus your manual checks in your DAWs.

## 12. Risks

- **"Good" is the hard part.** Rules make plausible music; the difference between plausible and moving is in the devices,
  the library and your ear. Mitigation: alternatives over a single answer, the listening batches, the taste profile, and an
  honest stop if the rules plateau (then the learned proposer).
- **Library authoring cost.** 500 progressions with tags and reasons is a large writing job. I can draft quickly; review
  by ear is the bottleneck. Ship at 150, grow in batches.
- **Simplicity erodes.** Every Scaler feature wants a panel. Rule: a new control must be a verb on a lane or chord, or it
  waits.
- **Plugin support across hosts and operating systems** is real work (signing on macOS and Windows, host quirks). Linux
  VST3 and CLAP first, on your machine.
- **The in-app sound.** The free samples limit how good a sketch sounds inside Keyline (09 §12). Once the MIDI is in your
  DAW, your own libraries take over, so this matters less for the Assistant than for films.

## 13. Decisions needed from you

1. **Your DAW and operating system** for the first plugin target (decides VST3 or CLAP first, and which host is tested).
2. **Plugin toolkit:** JUCE (my lean) or iPlug2.
3. **Unlocking:** staged opening (section 9) or one unlock at the end of the course.
4. **Naming:** "the Assistant" in the sidebar, or a name such as Writing Room.
5. **References in the library:** descriptive names only (my recommendation), or "in the style of" tags naming films or
   composers.

## Sources

- Scaler 3 features: [Scaler Music product page](https://www.scalermusic.com/products/scaler-3),
  [Sound On Sound news](https://www.soundonsound.com/news/scaler-music-introduce-scaler-3),
  [Plugin Boutique listing](https://pluginboutique.com/product/3-Studio-Tools/93-Music-Theory-Tools/14563)
- MIDI out from plugins in Ableton: [Scaler 3 MIDI output routing guide](https://scalermusic.com/wp-content/uploads/2025/06/Scaler-3-MIDI-Output-DAW-Routing-Guide.pdf),
  [Ableton: accessing the MIDI output of a VST plug-in](https://help.ableton.com/hc/en-us/articles/209070189-Accessing-the-MIDI-output-of-a-VST-plug-in),
  [Scaler forum on Ableton routing](https://forum.scalermusic.com/t/basic-scaler-3-ableton-12-midi-integration/24114)
- VST 3 under MIT: [Steinberg licensing FAQ](https://steinbergmedia.github.io/vst3_dev_portal/pages/FAQ/Licensing.html),
  [Sound On Sound](https://www.soundonsound.com/news/steinberg-adopt-mit-license-vst3)
- Windows app-to-app MIDI: [Windows blog, February 2026](https://blogs.windows.com/windowsexperience/2026/02/17/making-music-with-midi-just-got-a-real-boost-in-windows-11/),
  [heise](https://heise.de/-11181074)
