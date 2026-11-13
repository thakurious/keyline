# Keyline: the music engine, scoped

Status: scope and plan, 2026-11-04. Nothing here is built yet. It replaces the "fantasy composer" as the thing every
generated piece (films, cues, later backing tracks) comes from.

The brief, in your words: one core engine that writes music a player will play; memorable cues and melodies; works across
several genres; writes full arrangements with every instrument's limits in mind; and when you start a film or a cue you
choose the instruments and the music is written for those (each of the style's parts goes to the best-suited chosen instrument; with a large band some instruments get no part).

## 0. Decisions (2026-11-04)

1. **Styles:** the list in 4.4 is right, cinematic first. See the consequence in 2.
2. **Instruments:** orchestral only for now (strings, winds, brass, harp, keys, tuned percussion, timpani, choir). No drum kit, guitar or bass guitar.
3. **Reach:** films and cues only. Not the Jam Room or daily content yet.
4. **Notation:** MIDI is enough. No MusicXML, no score view.
5. **A small learned model later:** open, to be discussed when the rules plateau.
6. **Saved films:** the app is not live, so there is nothing to keep. No version freezing, no "write it again" feature.
7. **Listening:** you will rate generated batches at the end of each phase that changes how music sounds.

Consequence of 2: pop, rock and jazz as normally played need drums and guitar. With orchestral instruments only, the five styles
become **the style written for an orchestral or chamber band**: a pop ballad for piano and strings, a jazz trio feel for piano,
upright bass (pizzicato) and vibraphone or saxophone, folk for strings and plucked instruments, ambient for pads and tuned
percussion. Rock waits until there are drum and guitar sounds. This is in 4.4 and in phase E5 below.

## 1. What exists today (read from the code)

`app/src/renderer/src/engine/compose/` (about 1,200 lines) plus `audio/ranges.ts` and `engine/film.ts`.

- **One genre, one palette.** `FilmParams.genre` is the literal `'fantasy'`. Each of five roles (intro, journey, wonder, peril,
  triumph) has a hand-written palette in `fantasy.ts`: which instrument plays the theme, the pad, the bass, which extras
  join. The player does not choose instruments for the written music.
- **Small harmonic vocabulary.** Four modes (`MODES`), triads only (`Quality = maj | min | dim`), progressions picked from
  hand-written loops, one chord per bar, eight-bar sections.
- **One theme recipe per film.** `makeMotif` picks a contour, a height, two rhythm cells, an answer shift; every reel writes
  its tune from that recipe, so a film has one recognisable theme. This is a sound idea and the part most worth keeping.
- **Accompaniment is fixed patterns.** Pad, bass (root, root-fifth, pulse), harp arpeggio, celesta sparkle, horn fifths,
  spiccato ostinato, brass, timpani. Each is a few lines of hard-coded rhythm.
- **Instrument limits are checked in one place only.** `RANGES` gives a full and a comfortable range per instrument and
  `fitToInstrument` shifts whole octaves. It is applied to the theme and its double. **The other lanes (harp, horns, bass,
  ostinato, brass) are never checked against their instruments.** The quality gate (`issues`) looks at the theme and the bass
  only: leaps over an octave, four repeated notes, chord tones on strong beats, landing on the chord, theme range, parallel
  fifths with the bass.
- **No notion of** polyphony limits, note speed, breath, bowing, hand span, transposition, articulation, dynamics by register,
  blend and balance, or what the sample packs can actually sound.
- **Determinism is a product feature.** A film is stored as its choices plus a seed and recomposed on demand. Changing the
  algorithm silently changes every saved film (see section 9).

These limits are the shape of the work: the foundation is good (seeded, tested, reseed-until-valid), but the music is written
*for a fixed band* and *checked lightly*. The new engine writes for *any band* and *checks everything*.

## 2. What the research says

Searches were done on 2026-11-04. Where a source was an abstract or a vendor page, it is marked. Nothing below was
re-derived by listening.

**Approach.** Recent symbolic music generation is dominated by neural sequence models, with a survey of the field covering
conditional, controllable and accompaniment-arrangement tasks
([Ji, Yang and Luo, 2023](https://acousticslab.org/RECA293/293Files/293Downloads/JiEtAl2023_DeepLearningMusicGeneration.pdf)).
Multi-track transformers exist that control instrumentation and note density and can regenerate a track or a bar
([MMM](https://arxiv.org/pdf/2008.06048)), and pre-trained models have been adapted to arrangement tasks such as band
arrangement and drum arrangement ([Ou et al.](https://arxiv.org/html/2408.15176v1)). The same survey notes that many
historical systems were rule-only. The search did not turn up a head-to-head of rule-based and neural arrangement, so the
choice in section 3 is a judgement, not a measured result.

**Rules and constraints are an established, formalised route.** Constraint programming has been used to model counterpoint,
harmony, rhythm, form and instrumentation, because music theory is itself written as rules
([Anders and Miranda, 2011](https://researchportal.plymouth.ac.uk/en/publications/constraint-programming-systems-for-modeling-music-theories-and-co/)).
That is the closest match to "never write what an instrument cannot play": playing limits are hard constraints.

**Playability is handled as select-then-verify.** Arrangement work for a target instrument analyses the source, scores each
phrase's importance, and selects what fits the instrument's limits using a separate playability check
([Huang, Chiu and Shan, 2012](https://ir.lib.nycu.edu.tw/handle/11536/15708)). For several instruments at once, a 2023 paper
states it knew of no published general algorithm and describes a search over transpositions and part permutations ranked by
how close each part sits to its instrument's range centre ([CMMR 2023](https://zenodo.org/records/10113103/files/cmmr2023_3c-P4.pdf)).
Polyphonic instruments (piano, guitar) need fingering and note-dropping decisions. The results gave nothing on orchestral
idiom (bowing, breath, doubling conventions); that knowledge has to come from orchestration texts and from your own
Instrument Ranges chapter.

**Harmony has real formal models.** Jazz chord sequences have a generative grammar
([Steedman, 1984](https://www.research.ed.ac.uk/en/publications/a-generative-grammar-for-jazz-chord-sequences/);
[Rohrmeier, 2020](https://www.epfl.ch/labs/dcml/a-grammar-theory-of-jazz-harmony/)) built on preparation and prolongation,
covering diatonic harmony, modulation, borrowing and substitution. These define well-formed sequences and so can generate
them; the results described no generation system built on them, so that step is ours.

**Melody has a simple probabilistic base.** Temperley's model scores a pitch by three things multiplied together: stay in a
narrow range, move by small intervals, fit the key's pitch profile
([Music and Probability](https://music.informatics.indiana.edu/courses/I546/pdf/temperley.pdf), summary only). It makes a
good *baseline* melody sampler that we then shape with motif rules.

**What makes a melody memorable: partly known.** Studies find contour (the pattern of ups and downs) matters for remembering
new melodies, and that listeners also form contours of rhythms
([Ohio State](https://kb.osu.edu/items/9814d267-7dc4-41f9-a349-132895fab8e8)); a recognition study found *rare* motivic
patterns raise both hits and false alarms, i.e. distinctive material is stored more strongly
([Müllensiefen and Halpern, poster](https://eprints-gro.gold.ac.uk/10216/1/NeuroScMusicPoster_HitsMusicalMemory_2011.pdf)).
Advice like "repeat with variation" and "keep the range narrow" appears in many practitioner guides but was not backed by
those studies. **There is no automatic measure of "memorable"**; we can only build proxies (section 6) and judge by ear.

**Measuring output.** MusPy and the Jazz Transformer work define objective metrics: pitch-class entropy, scale consistency,
groove consistency (bar-to-bar similarity of where notes start), polyphony, empty-beat rate
([MusPy](https://arxiv.org/pdf/2008.01951), [MusDr](https://github.com/slSeanWU/MusDr)). They are normally compared with a
reference corpus. We have no corpus we may ship, so target bands would be set by hand per style.

**Film practice** gives requirements for cues: a cue has defined start and end points tied to picture; hit points are moments
the music must land on; composers lay out tempo against the hit points before writing; edits move hit points, so music must
be re-timable; a leitmotif is a short theme tied to a character or idea that recurs and develops
([hit points](https://sounddesign.irpr.agency/glossary/hit-point/),
[tempo maps](https://packtpub.com/en-za/product/scoring-to-picture-in-logic-pro-10-9781837636891/chapter/chapter-7-creating-tempo-maps)).
Mostly practitioner material.

**Libraries.** [tonal.js](https://awesome.ecosyste.ms/projects/github.com%2Ftonaljs%2Ftonal) (JavaScript, MIT) covers notes,
intervals, chords, scales, keys. We already have our own theory code, so it is a reference, not a need. music21 is Python
(BSD). Magenta's JavaScript models need TensorFlow.js; the licence was not confirmed in the search.

## 3. The decision that shapes everything: rules and search, not a neural model

**Recommendation: a deterministic, seeded, symbolic engine, built as a planner, a set of generators, and a critic that can
repair.** Optionally, a small neural model later as one more *proposer* behind the same critic.

Why not lead with a neural model:

| Need | Rules and search | Neural model |
|---|---|---|
| Never write an unplayable note | Hard constraint, provably met | Soft preference, can leak; still needs a checker |
| Same choices give the same piece | Natural | Needs frozen weights and runtime, heavier |
| Works offline, small, fast in Electron | Yes | Ships tens to hundreds of MB, GPU or slow CPU |
| Explain why (a learning app can teach it) | Yes: "the tune lands on a chord tone" | Opaque |
| Training data and licence | None needed | Needs a corpus we may not be able to ship |
| Per-instrument, per-genre control | Edit a data file | Retrain |
| Surprise and stylistic flair | Weaker; the risk to manage | Stronger |

The weak spot of rules is flair, so the plan puts the effort there: richer style data, motif-development operators, many
candidates ranked by a critic. The critic and the instrument model are needed either way, so a neural proposer can be added
later without redoing anything.

## 4. Architecture

Pure TypeScript in `engine/music/`, no audio or UI imports, runs in a worker. Every stage is a function of
`(brief, seed)`. Stages, in order:

```
Brief ─► Planner ─► Harmony ─► Melody + Motifs ─► Parts (bass, rhythm, counter, fills)
      ─► Arranger (roles to the chosen instruments) ─► Playability repair ─► Critic ─► Realiser ─► Score
```

### 4.1 Score model (the single representation)
Tracks of events with pitch, start, length, velocity, **articulation**, and the instrument; a tempo map and meter map; a
section tree (piece, section, phrase, bar); chord and key tracks; hit-point markers. Beats are rationals (so triplets and
swing are exact). One model for generation, checking, playing in the lane, MIDI export and the film editor.

### 4.2 Theory layer (extend what exists)
Chords with sevenths, extensions, suspensions, slash bass, inversions (today: triads only). More scales and modes (today:
major, Lydian, Dorian, Aeolian), including pentatonic, blues, harmonic and melodic minor, Mixolydian, Phrygian. Tonal plans
across sections (modulation, pivot chords, relative and parallel moves). Voice leading as a reusable function.

### 4.3 Instrument capability model (the heart of "never write what it cannot play")
One record per instrument in `content/instruments/`, validated by tests:

- **Range:** written and sounding, full and comfortable, plus a register map saying how it sounds (breathy low flute, weak
  middle clarinet, as the existing range notes already do).
- **Transposition and clef**, for export and for the player who reads.
- **Polyphony and shape:** monophonic, double stops, chord shapes. Guitar: tuning, string and fret, maximum hand span. Piano:
  two hands, span. Harp: pitch classes per pedal setting.
- **Speed:** maximum notes per second by register and articulation; repeated-note limits for winds and brass.
- **Breath and bow:** longest phrase for winds and brass; where a string player must change bow.
- **Articulations available**, and which of our **samples** can actually sound them (we have legato, pizzicato, tremolo,
  spiccato strings today; engine must not ask for what we cannot play).
- **Dynamic behaviour by register:** how loud and how soft it can go at the top and bottom.
- **Roles it suits:** melody, counter-melody, pad, bass, ostinato, rhythm, colour, hit; and blend and balance weights.
- **Difficulty for a learner** where the instrument is the one the player plays (linked to the skill tree).

Two functions come out of it: `check(part, instrument)` returns every violation with a bar and a reason; `repair(part,
instrument)` fixes what it can (octave displacement, thinning chords to what the shape allows, splitting a fast line between
two players, shortening a phrase for a breath) and says what it changed. Selecting what fits and then verifying is the
established pattern in the arrangement literature.

### 4.4 Style packs (what makes it work across genres)
A style is **data, not code**: a file the engine reads. A pack holds tempo and meter ranges; the harmonic vocabulary (chord
grammar or weighted transitions, cadence set, harmonic rhythm); scale preferences; melodic profile (range, step to leap ratio,
rhythmic density, syncopation, phrase shapes); groove templates per role (drums, bass, comping, ostinato) on a rhythmic grid
with swing; form templates; instrumentation templates (which roles an ensemble of this kind needs); and the dynamic arc.
The existing fantasy composer becomes the first pack, ported with a test proving parity.

Packs are the main authoring cost and the main risk to authenticity (section 8). Proposed first set, chosen to be as
different from each other as possible so the abstractions are really tested:

1. Cinematic orchestral (the existing fantasy, widened: adventure, tension, wonder, sorrow, triumph).
2. Pop ballad (four-chord loops, verse and chorus; piano and strings; rock waits for drum and guitar sounds).
3. Jazz and lo-fi (extended chords, ii-V-I grammar, swing, walking bass on pizzicato basses, piano comping, vibraphone or saxophone lead).
4. Folk and acoustic (modal, waltz and 6/8, plucked and bowed strings).
5. Ambient and electronic (long pads, slow harmonic rhythm, pulses, texture over melody).

### 4.5 Planner (form, energy, instrumentation over time)
Turns a brief into a **section plan**: how many sections and bars, an **energy curve** per section, a **tonal plan**, which
instruments enter and leave when (density curve), transitions (pickups, fills, cadences, risers, a held breath before a
return), and where **hit points** fall. For cues, the plan is built *backwards from the hit points*: choose a tempo (and a
tempo map if needed) so beats land on them, then fill between. Because edits move hit points, a cue is stored as a plan plus
seed so it can be re-planned without losing its theme.

### 4.6 Harmony generator
For tonal styles, a functional grammar (preparation and prolongation, as in the jazz-harmony work) sampled with style weights;
for modal and cinematic styles, vamp and loop generators with controlled change points. Always followed by voice leading.

### 4.7 Melody and motif generator (the memorability work, section 6)
### 4.8 Parts generators
Bass lines, comping and arpeggio figures, ostinati, pads, counter-melodies and fills, all pulled from groove and figure
templates in the style pack and fitted to the chord track. Counter-melodies are written against the tune with simple
counterpoint rules (avoid parallel fifths and octaves, contrary motion at cadences, stay out of the tune's register).

### 4.9 Arranger (writing for the band the user picked)
Input: the parts and the chosen instruments (with optional role hints). Output: each part assigned to an instrument, with
doublings, voicings and registers. The core is a **cost-based assignment search**: for each role, try instruments and
octaves, score by comfort (distance from the range centre), idiom (does the instrument suit the role), balance (not two
instruments fighting for one register), blend (the pack's preferences), and variety over time. When the chosen band is
incomplete the arranger must degrade gracefully: no bass instrument means the lowest instrument takes the bass, a solo piano
gets a real two-hand arrangement, a single flute gets the tune alone. Rules, not a table: "no violin" must not mean a crash.

### 4.10 Critic and repair loop
After generation, every piece is **checked** and **scored**, then repaired or regenerated:

- *Hard checks* (any failure is repaired or rejected): range, polyphony, speed, breath, hand span, articulation available,
  voice-leading faults, collisions, silence where an instrument should not rest, hit points missed.
- *Soft scores* (rank candidates): tonal stability (pitch-class entropy band), scale consistency, groove consistency
  (bar-to-bar similarity), motif recurrence, contour distinctiveness, density and register balance, climax placement.
- Order: repair first, regenerate a section second, reseed last. The current composer reseeds a whole reel up to 24 times,
  which is wasteful and shrinks variety; repairing in place keeps good material.

### 4.11 Realiser
Turns the score into sound and files: humanised timing and velocity by style and instrument, swing, articulation to sample
choice, dynamics shaping by phrase, MIDI export (exists) and later MusicXML. Humanising is deliberately last so the earlier
stages work on a clean grid.

### 4.12 Player-facing: the lane the player plays
Every piece names which part the player performs. A **difficulty reducer** turns that part into one the player can play now:
simpler rhythm, a narrower hand span, a friendlier key, fewer simultaneous notes, tied to the skill tree concepts and the
player's tier. This is what ties the engine to the learning product, and it reuses the instrument model (the player is one
more instrument with a learned capability set).

## 5. The brief: what a film or cue passes in

```ts
interface Brief {
  style: string                       // a style pack id
  mood: { valence: number; energy: number; tension: number }  // an arc, not a label
  length: { bars?: number; seconds?: number } | { sections: SectionIntent[] }
  key?: KeyId; tempo?: number | [number, number]; meter?: Meter
  ensemble: { instrument: string; role?: Role; required?: boolean }[]   // the player's pick
  hitPoints?: { at: number; kind: 'stinger' | 'swell' | 'cut'; weight: number }[]
  motif?: MotifRecipe                 // reuse a theme across cues: a leitmotif
  player?: { lane: 'melody' | 'bass' | 'chords' | string; level: SkillSnapshot }
  seed: number
}
```

Same brief, same engine version: same music. The motif is a first-class input so a film's cues share a theme and a character
can have their own (leitmotif).

## 6. Memorable melodies: what we can build, and how we will judge

**Design** (from the research and standard craft; the starting hypotheses, to be tested by ear):
- Start from a **motif** of 3 to 7 notes with a distinctive rhythm cell and a clear contour; make it slightly unusual rather
  than average (distinctive patterns are stored more strongly).
- Put **developments** in a toolbox: repeat, sequence (same shape, new pitch), invert, stretch or squeeze the rhythm, fragment,
  displace rhythmically, change the harmony underneath.
- Shape the **phrase**: period (question and answer), sentence (idea, repeat, continue to the cadence), 2+2+4. Place the
  **climax** deliberately (a high point once per phrase or section, not scattered), and resolve with long notes on chord tones.
- Keep it **singable**: a base sampler in the style of Temperley's model (narrow range, small steps, key profile) with leaps
  allowed on purpose and answered by a step back the other way.
- **Anchor to harmony:** chord tones on strong beats, non-chord tones as passing, neighbour, suspension and appoggiatura.
- **Hook placement and repetition:** the motif returns at planned places (start of sections, the cadence of the last phrase).

**Proxies a computer can measure** (necessary, not sufficient): number and spacing of motif recurrences, self-similarity of the
melody, contour distinctiveness against the style's average, rhythm distinctiveness, range, leap proportion, climax position,
pitch-class entropy. Used to rank candidates.

**Judging for real** needs ears. Plan: a development-only **listening tool** that renders a batch of N pieces for a style
and lets you rate and tag them (good, forgettable, wrong, unplayable) and write why; ratings tune the critic's weights. This is
the only honest way to learn what "memorable" means for you. Without it the engine can be correct and dull.

## 7. Testing and quality gates

- **Property tests over thousands of seeds:** for every style, every instrument, and many random ensembles, no note outside
  range, polyphony within limits, speed within limits, hit points met, a theme present, the player's lane within the player's
  level. Failures show the seed.
- **Golden tests per engine version** (below) and **metric bands per style** so a change that makes jazz harmony less jazzy fails.
- **Ensemble fuzzing:** every pair and triple of instruments, plus awkward sets (solo flute, tuba and harp), must produce a
  valid, non-empty piece.
- **Performance budget:** a full film composes in under a second in a worker; a cue in under 200 ms.
- **Dev gallery:** render a grid of pieces to MIDI (and audio with the in-app samples) for review.

## 8. Risks, and what cannot be verified without you

- **Authenticity per genre** needs domain knowledge: drum grooves, jazz voicings, rock riffs, folk figures. Each pack is a body
  of authoring and review. Mitigation: few genres at first, each reviewed by ear by you, copy no melodies (store abstract
  features only), and keep the pack format simple enough to edit.
- **Instrument idiom** (bowing, breath, mutes, harp pedals, guitar voicings) is not in the search results; it comes from
  orchestration texts and your own chapters, and wants someone who plays the instrument to review the capability records.
- **Sample coverage:** the engine can only write for what we can sound. We ship a fixed set of packs today (strings, winds,
  brass, harp, celesta, choir, keys, a little percussion, no drum kit, no guitar, no bass guitar). Pop, rock and jazz packs
  need drums and bass and guitar samples or synthesised stand-ins. **This may be the largest dependency outside the engine.**
- **"Memorable" cannot be automated.** Section 6.
- **Combinatorial explosion** of styles times instruments times moods: handled by tests that generate, not by hand-checking.
- **Plausible but dull** is the failure mode of rule engines. Mitigation: motif development, many candidates, the listening tool.
- **Hidden coupling:** films, cues, Orchestra, daily and weekly content all use composed output. The migration must keep
  existing saved films valid (next section).

## 9. Versioning and saved films

Decided (0.6): the app is not live, so no saved film has to survive. Films and cues still store a brief and a seed; when the engine changes, they are simply written again. If that changes once there are real users, store the composed score with the film.

## 10. Phasing

Sizes are relative effort (S, M, L, XL), not time. Each phase ships on its own and keeps all existing features working.

| Phase | Contents | Size | Done when |
|---|---|---|---|
| **E0 Foundations** | Score model, rational time, seeded RNG; theory extensions (7ths and extensions, more modes); **instrument capability model with `check` and `repair`**; apply `check` to the *existing* composer's lanes | M | Property tests pass for all existing instruments; the existing film is checked end to end, and any out-of-range lane the check finds is fixed |
| **E1 Planner and style pack format** | Section plan, energy curve, tonal plan, hit-point-first tempo planning; pack file format; port fantasy to a pack; freeze v1 | L | New fantasy pack matches v1 on metrics; v1 films replay unchanged |
| **E2 Harmony and melody** | Chord grammar and loop generators; voice leading; motif and development toolbox; phrase forms; climax placement; metrics | L | Melody metrics land in the pack's bands; you rate a batch as clearly better than v1 |
| **E3 Parts and arranger** | Bass, comping, ostinato, counter-melody, fills; role assignment over any chosen ensemble; graceful degradation | L | Fuzzing over ensembles passes; a solo piano, a string quartet and a full orchestra all sound intentional |
| **E4 Critic and repair loop** | Hard checks, soft scores, repair-first strategy; regeneration of one section | M | Compose time and variety both better than whole-reel reseeding |
| **E5 Genre packs 2 to 5** | Pop ballad, jazz and lo-fi, folk, ambient, all for orchestral and chamber instruments; groove templates; bass and comping roles (no drums or guitars until they have sounds) | XL | Each pack passes tests and your listening review |
| **E6 Product integration** | Instrument picker in Film and Cue; brief UI; difficulty reducer for the player's lane; dev listening tool | L | You pick instruments and get music for them, playable at your level |
| **E7 Realiser and extras** | Humanising, articulation to sample mapping, leitmotif reuse across cues | M | Output sounds performed, not quantised |
| **E8 Optional** | Neural proposer behind the critic (experiment); more packs; Jam Room backing from the same engine | open | Only if the rule engine's ceiling is the limit |

Suggested order of attack: **E0 first.** It is the highest-value fix (it finds bugs in what exists, such as lanes outside their
instruments), it is needed by everything after it, and it can be verified without listening.

## 11. Still open

- A small learned model later (0.5): decide when the rules plateau, using the listening ratings as evidence.

## 12. Progress

**E0, first slice: done (2026-11-04).**
- `content/instruments/capabilities.ts`: a record for each of the 63 orchestral and keyboard instruments the app can sound: range
  (from the Instrument Ranges chapter where it has one; standard figures marked `reference` otherwise, to be confirmed by a
  player), how many players the sound stands for (the most notes at once), widest chord span, note speed, breath for winds and
  brass, and the roles it suits.
- `engine/music/playability.ts`: `check(notes, instrument, tempo)` lists every violation (range, too many at once, too wide,
  too fast, no breath, unknown instrument); `repair` changes as little as it can (octave moves, thinning a chord from the
  middle, dropping the quietest notes of a run that is too fast, a breath at the end of a phrase) and says what it changed.
- **Audit of the existing composer** (480 films, 16,000 lanes): the trombone was asked for notes below its range 858 times, and
  the flute theme and the oboe, horn and trumpet doubles ran 10 seconds or more with no chance to breathe. The trombone is fixed
  at its source; the composer now ends with a playability pass, and a test checks every lane of 480 films comes out playable.
  What the pass still changes is only breaths, which a player takes at phrase ends.
- **Known limits of the model, to settle before the arranger depends on it:** the harp's pedals are not modelled; the piano is a
  single span; per-register speed and dynamics are not yet in the records; the capability figures marked `reference` and every
  `voices` number (how many players a sound stands for) are my figures and want review by someone who plays the instruments.

**E0, rest: done.** `engine/music/time.ts` (a 48-step grid per beat, so triplets and swing are exact), `score.ts` (Part, Piece,
Section, ChordEvent), `theory.ts` (nine scales; chords with sevenths, suspensions, added ninths and inversions; spelling that
follows the mode, so B♭ in D minor is not "A♯"; voice leading for any number of notes).

**E1: done.** A style pack is data (`content/styles/`): `cinematic.ts` holds the scales, tempos, chord loops, colour chords,
cadences, the form of each scene with its energy, and the band for each scene (which instrument plays which figure, from what
energy, from which bar). The planner (`plan.ts`) turns a brief into scale, tempo, sections and the parts playing in each.
Figures (`figures.ts`) are small functions for the accompaniment. The critic (`critic.ts`) is the old gate ported. The film
composer now runs on all this; the first composer is kept as `compose/v1.ts` for comparison.

**E2: done.**
- **Harmony** (`harmony.ts`): colour chords by the pack's chances (V7, IVmaj7, vi7, Imaj7, bVIImaj7...), a suspension before a
  dominant cadence (Asus4 then A7, shown as "Asus4→A7"), bass smoothing with inversions; the chord that closes a section stays plain.
- **The hook** (`motif.ts`): one bar chosen from many for a leap answered by a step, a mixed rhythm and an outline that is not a
  scale run. Every reel of a film is built from it.
- **The tune** (`melody.ts`): an eight-bar form (hook, echo, a varied hook, a half close, the hook again, the peak, a run down,
  the cadence; a development section quickens and climbs instead), each strong or long note moved to the chord, 48 candidates
  built from different choices and ranked by `metrics.ts`; the best is kept.
- **Measures** (`metrics.ts`): chord tones on strong beats, step share, range, pitch-class entropy, bars carrying the hook,
  density, note-length variety, where the high point falls and how often it is sounded, unanswered leaps, repeated notes.
- **Gates** (`engine.test.ts`, 366 tests in the engine folder): over 432 sections, chord tones on strong beats are about 100%, the
  hook returns in about four bars of eight, the range averages about 13 semitones, step share about 0.52, unanswered leaps about
  0.56 a section, no note repeated four times, the first bar of every reel has exactly the hook's rhythm.
- **Engine lab** (`/lab`, in the app): films from the new engine beside the first composer's for the same choices, to play and
  mark.

**Known weaknesses at the end of E2** (found by reading the output, not by ear):
- Step share (about 0.52) is below the 0.6 to 0.7 of much folk melody, because every bar of the hook carries a leap.
- Many section endings are a single long note on the tonic or third; it reads as a full stop and may feel the same everywhere.
- Accompaniment is still the first composer's patterns (E3). The new tunes sit over them, and over richer chords than before.
- Memorability is unproven: the metrics say a tune is well formed, not that it is good. That is what the lab is for.

**First listening review (2026-11-04) and the mix pass.** Heard: the new engine and the first composer sound very close, the new
one with a small edge; chimes and clicks stand out; the sound quality is poor, probably the free sources.
Measured (in the app, with the real samples; `audio/analysis.ts`, `e2e/loudness.mjs`):
- Instruments differ by about 20 dB at the same velocity (flute -29 dB, celesta -31, timpani -49, basses -48, A-weighted). In
  the Wonder reel the celesta theme measured -27.5 dB against -41 for the strings pad and -46 to -49 for the bass.
- The glockenspiel and celesta sparkle were the most sharply attacked and brightest parts (centre of sound 4.5 kHz).
- The default studio is a dry booth with a close microphone and no room: everything dry and in the centre.
Changes: every composed part is balanced by what it is for (`content/instruments/mix.ts`: tune leads, others sit 6 to 10 dB
behind; the table is re-made by `e2e/loudness.mjs`), placed where the instrument sits on a stage, bells and bars are rolled off
at 5 to 7 kHz with a slower attack, film playback has its own concert-hall reverb when the studio has no room, and notes end
on a fully faded tail. The first composer is given the same mix in the lab so the comparison is of the writing alone.
Why the two sound close: both use the same instruments, chord loops, accompaniment figures and mix; the tune is the only thing
E2 changed. A bigger difference needs the arrangement (E3) and a performance (humanising, E7).
Not fixable in code: the quality of the samples themselves.

**More styles (2026-11-04).** After the mix pass the new melody was liked and more genres were asked for, to judge the engine
better. Four style packs were added to the cinematic one (`content/styles/`): **Epic trailer** (a slow timpani pulse and tremolo
strings, then a build with a rising riser, sixteenth-note spiccato strings and low brass "braam" chords, then trumpet over a full
orchestra and choir), **Pop ballad** (verse, chorus and bridge for piano and strings, with a broken-chord piano), **Jazz lounge**
(swung eighths, a walking bass on pizzicato strings, comping piano and a vibraphone or saxophone lead over seventh-chord loops) and
**Ambient** (long chords, a slow harp, an organ drone, a few notes of tune with room round them).
What it took in the engine: scenes, moods and arcs now belong to the pack (not to the fantasy film); sections of four or eight
bars; a hook rhythm list per style; swing as a pack setting (the pushed note keeps its end so it never overlaps the next); ten
new figures; and a walking bass that carries its line from bar to bar. Packs share tests that check every instrument has a
capability record and a loudness, every lane of 5 styles x 3 moods x many seeds passes the playability check, runs are
deterministic, and swing really moves the off-beats. The generators now write playable parts without leaning on repair (the only
repairs left are a breath at the end of a long wind or brass phrase).
Limits: still 4/4 only (no waltz or 6/8 yet), orchestral and chamber instruments only (no drum kit or guitar, so no rock), the
film pages still make only fantasy films (a genre choice in the New film panel is the next product step), and the same
accompaniment and mix rules apply to all styles, so some will sit better than others until they are heard.

**New film flow and playing in layers (2026-11-04).** The New film panel is now a dialog (`components/film/NewFilmDialog.tsx`, on a
new `components/ui/Dialog.tsx`): style, mood, key (named for the mode: D Phrygian), length (with the scenes shown), instruments (the
style's own band, presets such as string quartet, piano and strings, jazz quartet, or any instruments chosen one by one), a title
and a "Surprise me" seed, and a **Hear a sketch** button that plays a reel before the film is made. The choices are stored with the
film (`genre`, `mood`, `tonic`, `reels`, `seed`, optional `ensemble`) and the film is recomposed from them.
Writing for the instruments chosen is a first arranger (`engine/music/arrange.ts`): each part of the style goes to the chosen
instrument that suits it best (same instrument, same kind, the right register, a bass that reaches down, one not already
overused), the tune is always kept, a part no chosen instrument can play is left out, and a double on the tune's own instrument is
dropped. Tests write films for every style and every preset and check that only the chosen instruments are used and every
line is playable. It is a rule-based first version: it does not yet re-voice a part for the new instrument beyond the playability
repair, so a quartet's film keeps the style's figures.
**Playing a layered film on one MIDI keyboard** is overdubbing, one part per pass, as in a recording studio. Every part except a
copy of the tune can be played (`Part.playable`), each with an effort label (`engine/music/effort.ts`: easy, medium, hard, from the
most notes at once and the most moments a second). A pass plays one part in wait mode (each note or chord is waited for at the
line, so there is no timing to keep), moved by whole octaves onto the player's keyboard, with the rest of the reel sounding
underneath, including parts already recorded; the take replaces the engine's part, and the next pass hears it. A part wider than
the keyboard is disabled with a reason. Not done: a "sparse" version of a hard part, listening to a take against the original,
and recording more than one part at a time.

