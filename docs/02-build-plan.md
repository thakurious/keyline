# Keyline: Build Plan

The order we build the app in. Each step ends with something that runs.

| Step | What | Status |
|---|---|---|
| 1 | **App skeleton.** Electron + Vite + React + TypeScript + Tailwind, the design system as React components, app shell, routing, component gallery | Done |
| 2 | **MIDI and sound.** Device detection, calibration flow, octave-shift tracking, timing check, built-in sampler (free piano and orchestral samples), Settings page | Done |
| 3 | **Theory engine and grading.** Note spelling, chords, scales, keys; concept catalogue, generators, exercise model; grading for pitch, timing, velocity and legato overlap (see `03-curriculum-engine.md` §9) | Done |
| 4 | **Play view.** Falling notes driven by a clock, wait and tempo modes, live feedback, results screen | Done |
| 5 | **Missions and course data.** Mission format, unlock engine, Prologue to Act II content (23 missions), mission briefings with Prove it, course map and key map | Done |
| 6 | **Progress and game system.** SQLite storage (`node:sqlite` in the main process), XP, ranks, stars, mastery tiers, FSRS review, daily tasks, streaks, achievements | Done |
| 7 | **Practice builder.** Chords, scales, progressions, ear and melody drills in any keys; positions, voicing, tempo, length; difficulty as hint levels; saved drills in the database; Surprise me | Done |
| 8 | **Theory courses.** Vault importer, Crash Course, Deep Theory, placement test, glossary, everywhere-glossary | Done (every Deep Theory chapter has a teacher-voice opening; prose inside some chapters is still clipped) |
| 9 | **Library.** Mood Codex, My music (MIDI import, progression input, `.mid` export) | Done |
| 10 | **Cues, onboarding, packaging.** Cue flow, first-run onboarding, installers for Linux, macOS and Windows | Done (`.deb`, signing and a macOS `.dmg` outstanding) |
| 11 | **Course content.** Acts III–V, style paths, side quests, hardware branches (`03-curriculum-engine.md` §4–§7) | In progress: the main campaign (Acts I–V) and the four style paths are complete; side quests (eight quest lines, 48 quests), the three hardware branches, Act exams, the weekly challenge and the instrument rewards complete |

## Where we are (2026-11-02)

Steps 1–10 are done. In step 11 the main campaign (Acts I–V, 47 missions and five Cues) is complete. Work through the
rest of step 11 in this order, one part per commit:

1. ~~**Style paths**~~ Done (2026-11-02). `content/style-paths.ts`: Epic / Trailer (E.1–E.C), Wonder / Fantasy
   (W.), Tension / Horror (T.) and Drama / Romance (D.), five missions and a Cue each. Each path's first mission
   has `unlock: { mission: '4.C' }`; `COURSE` (Acts then paths) is what the campaign evaluates, so the main campaign
   stays "Up next" while it lasts. Acts with a `path` letter are listed under "Style paths" on the Course page and
   labelled with `actLabel`. Clusters are passages (`content/pitch.ts`); the Deep Theory chapters on chromatic
   mediants, clusters and the minor-major seventh are still to write.
2. **Side quests** (§6), one quest line per commit, never blocking:
   1. ~~**Circle sweeps**~~ Done (2026-11-02). `content/side-quests.ts` (`QUEST_LINES`), nine sweeps.
   2. ~~**Rare modes**~~ Done (2026-11-02). `content/side-quests.ts`: Phrygian, Mixolydian, Locrian and the mode wheel.
   3. ~~**Other scales**~~ Done (2026-11-02). `content/side-quests.ts`: harmonic minor, melodic minor, blues, whole-tone,
      octatonic, Phrygian dominant.
   4. ~~**The chord collection**~~ Done (2026-11-02). `content/side-quests.ts`: three sweeps and six families.
   5. ~~**Harmony lab**~~ Done (2026-11-02). `content/side-quests.ts`: four sweeps and two sets.
   6. ~~**Ear trials**~~ Done (2026-11-02). `content/side-quests.ts`: four ladders.
   7. ~~**Tempo trials**~~ Done (2026-11-02). `content/side-quests.ts`: five trials.
   8. ~~**Melody library**~~ Done (2026-11-02). `content/melodies.ts`: five tunes.

   Side quests are complete: eight quest lines, 48 quests, 19 achievements.
3. **Hardware branches** (§7), using `minKeys`, one branch per commit:
   1. ~~**Two Hands** (37+)~~ Done (2026-11-02). `content/hardware.ts`: L.1–L.5.
   2. ~~**Piano Sketch** (61+)~~ Done (2026-11-02). `content/hardware.ts`: K.1–K.5.
   3. ~~**Orchestral Reduction** (88)~~ Done (2026-11-02). `content/hardware.ts`: F.1–F.5.
4. **Rewards and extras:** ~~the weekly challenge (§9.10)~~ and ~~the Act exam (§9.6)~~ (both done 2026-11-02, below).
   ~~**Instrument rewards**~~ (celesta after Cue III, choir after Cue V) done 2026-11-02, with stand-in samples (below).

Also outstanding, outside step 11:
- ~~Deep Theory chapters on chromatic mediants, clusters and the minor-major seventh~~ Done (2026-11-02, below). The teacher-voice editing pass on Deep Theory is done for every chapter's opening (below); the prose inside chapters is not.
- ~~A left-hand mode in Settings (`01-product-scope.md` §5).~~ Done (2026-11-02, below).
- Release: the `.deb` needs a homepage and maintainer email in `package.json` (waiting on the user); the macOS `.dmg`
  and code signing need a Mac.

How each part has been checked: Biome, `pnpm typecheck`, `pnpm test` and `pnpm build`, then the real app driven with
Playwright `_electron` (fresh `--user-data-dir`, notes sent with `aseqsend -p 14:0` into "Midi Through", progress
seeded through `window.keyline.progress` to reach later missions), screenshots looked at, docs updated, one commit.

## Stack (step 1)

| Part | Choice |
|---|---|
| Runtime | Electron 45 (Chromium 156, Node 24) |
| Build | electron-vite 6 on Vite 8 (Rolldown) |
| UI | React 19, Tailwind CSS 4 (tokens in `@theme`), TanStack Router (hash history) |
| State | Zustand 5 |
| Language | TypeScript 7 (native compiler), strict |
| Lint and format | Biome 2 |
| Tests | Vitest 5 + happy-dom |
| Storage (from step 6) | Node's built-in `node:sqlite`, so there is no native module to rebuild per platform |
| Packaging | electron-builder 26 |
| Fonts | Bundled through Fontsource, so the app works fully offline |

## Notes

- Samples are not in git. `pnpm samples` downloads them into `app/resources/samples` and checks each file against
  the SHA-256 in `app/scripts/samples.manifest.json`. Credits are in `app/resources/CREDITS.md` (CC BY 3.0).
- Samples reach the sandboxed renderer through the `keyline-asset://` protocol registered in the main process.
  It needs `corsEnabled` and an `Access-Control-Allow-Origin` header, because the page itself loads from `file://`.
- The octave buttons are tracked by inference: a note outside the calibrated range moves the shift to the nearest
  octave that explains it (`app/src/renderer/src/midi/octave.ts`).
- The MPK mini IV exposes five ports; only "MIDI Port" carries the keys. Port choice skips DAW, plugin, software
  control and loop-back ports (`midi/devices.ts`).
- The engine lives in `app/src/renderer/src/engine/`: `theory/` (spelled notes, scales and fingering, keys, chords,
  Roman numerals), `generators/` (specs to exercises, fitted to the calibrated range), `grader/` (wait and tempo
  graders, scoring, stars, review ratings) and `concepts.ts` (the catalogue). Right-hand scale fingering is derived
  from rules and tested against the vault's table for all 12 major keys. The developer Engine lab page
  (`#/dev/engine`) plays any concept through the real grader.
- The play view (`pages/play/`) runs a **session**: a list of generator specs with teacher-voice instructions
  (`stores/session.ts`). Missions will produce sessions in step 5; for now Today starts a preview of lesson 3.3
  (`content/preview.ts`) and the Engine lab can open any concept. Results feedback is written from the actual
  playing (`engine/feedback.ts`). The play view exposes `data-target-notes` for end-to-end tests.
- Missions are typed data in `app/src/renderer/src/content/` (one file per Act). `content/content.test.ts` checks
  every mission: teacher-voice text present, every exercise fits 25 keys, home and apply keys really played, keys
  only from open rings, claimed concepts actually trained, and the whole campaign completable in order.
- Progress lives in SQLite in the main process (`src/main/progress/store.ts`): one transaction per session, FSRS
  review scheduling, tiers bronze to platinum, XP, streaks, daily tasks, achievements, saved Practice drills and
  theory progress. Backups are a single JSON file; "Reset progress" keeps saved drills.
- Theory content: `pnpm theory` (`app/scripts/import-theory.mjs`) builds
  `src/renderer/src/content/theory/generated/` from two sources, using the parser in `content/theory/parse.ts`:
  - The **Crash Course** is written for Keyline in `app/content/crash/*.md`: frontmatter, callouts
    (`> [!keys]`, `> [!orchestra]`, `> [!warning]`, `> [!summary]`), live figures (`::figure chord="Dm7"`,
    `scale="Am" scaleName="harmonicMinor"`, `progression="ii7-V7-Imaj7" key="C"`, `notes="C E G"`, `circle="true"`)
    and a ```` ```questions ```` JSON block (`choice`, or `play` answered on the keyboard, with an optional `bass`).
  - **Deep Theory** is imported from the vaults (`THEORY_VAULTS`, default `~/Projects/music-theory-system/3-Obsidian-Vaults`).
    The importer resolves wikilinks to chapter links, turns "Builds on" and "comes later" callouts into links,
    drops the "In one line" abstracts, the Links sections and nav footers, and redraws keyboard images (scales,
    modes, chord roles, per-key chords and sevenths, progressions, the circle of fifths) as live figures. Infographics
    and staff notation are left out. Generated JSON is committed, so the app builds without the vaults.
  - **Partly outstanding (openings done, see below):** the teacher-voice editing pass on Deep Theory (docs/01 §4b point 3). The import is faithful to
    the vaults, so much of it still reads in the vault's clipped style, and chapters open straight into their first
    section because the abstracts are dropped. The pass should be done part by part, as edits in the vaults
    themselves, then re-imported.
- A Crash Course chapter is passed at 75% on its check questions; finishing it below that counts as read. Either opens
  the missions that need it (`reads` in the mission data). The placement test asks two questions per chapter and
  passes a chapter only when both are right first time; "I'm not sure" is always allowed.
- The everywhere-glossary: `content/theory/glossary.ts` holds hand-written entries; `terms.ts` explains any chord
  symbol or numeral from the entry for its quality. `<Term text="Dm7" />` wraps a label in a hover explanation; it is
  used in chapters, the play view's chord readout and the Practice preview.
- Web MIDI in Electron needs the `midiSysex` permission even for plain note messages: current Chromium gates all
  Web MIDI behind it. Both `midi` and `midiSysex` are allowed in `src/main/index.ts`; nothing else is.
- The renderer runs sandboxed with context isolation. The preload is CommonJS because sandboxed preloads must be.
- React Compiler is not enabled yet: its Babel integration for `@vitejs/plugin-react` 6 has a peer-version mismatch.
  Revisit when that settles.
- **Mood Codex** (`content/codex.ts`, `engine/codex.ts`, `pages/Codex.tsx`): 15 entries (the four modal colours,
  the borrowed iv, ♭VI–♭VII–I, two chromatic mediants, the epic loop, the Andalusian descent, the Picardy third,
  suspensions, a tonic pedal, open fifths and clusters). Each has teacher-voice text, a live figure, terms, the Deep
  Theory chapter behind it, and a Practice drill (a progression added to Practice's list). An entry opens when any one
  of its skills reaches bronze in any key, a listed mission is completed, or its chapter is read; skill ids are
  compared with ♭ and b treated alike. `ProgressBridge` stores new unlocks in `codex_unlock`, so an entry stays open
  and can be shown as new until it is viewed; the sidebar counts unseen entries. A content test checks that playing
  each entry's drill cleanly opens it. Deep Theory has no chapters on chromatic mediants or clusters yet; those entries
  link the nearest chapter and say so.
- The theory engine gained `i5`-style power-chord numerals and slash-degree numerals (`IV/1`, IV over the tonic) for
  pedals; the progression generator plays a bass note under slash chords and accepts chord symbols as steps.
- **MIDI files:** `midi/smf.ts` is a small reader and writer written for Keyline (notes, sustain, tempo, time and
  key signatures, names, programs). It replaces the `@tonejs/midi` named in the scope: that library and `midi-file`,
  which it wraps, have had no release since 2022 and 2023, and Keyline needs only a sliver of the format. It is
  tested against hand-built bytes (running status, note-on velocity 0, SysEx) and by round trip.
- **My music** (`engine/library/`, `pages/MyMusic.tsx`): a dropped or chosen `.mid` becomes parts (one per track and
  channel, drums left out), with the key found from the notes (Krumhansl–Kessler profiles, with the opening bass note
  weighted and a key signature preferred when it is nearly as likely), tempo, metre and sections of 8, 4 or 2 bars
  (repeats named as repeats). The player picks parts and a hand for each; "Both" splits a part at middle C. Any pass
  that can't sit on the keyboard by octave shifts alone is split at its middle pitch until it can, so 25 keys get
  more passes than 49. A section plays as one session through the `passage` generator, a pass per exercise, with the
  other passes folded onto the keyboard as ghost notes in the lane and heard softly with "Hear it". Typed
  progressions (`engine/library/progressionText.ts`) take numerals with a key or chord names, find the key when it is
  missing, and are played from numerals where possible, so they count towards the same skills as the course. Pieces
  live in the `piece` table (summaries in the snapshot, notes loaded on demand); a session's `piece` field records the
  best accuracy per section. Reset keeps the music but clears how well it has been played.
- **Export:** the play view records every key and pedal event of each attempt (`engine/take.ts`); the results screen
  saves the final attempt at each exercise as a one-track `.mid`, exercises a bar apart, timing as played (tempo-mode
  takes start from beat 1, wait-mode takes from the first note). The file goes through a save dialog in the main
  process (`src/main/files.ts`).
- Backups now include `codex_unlock` and `piece`; older backups without them still restore.
- The play view's overlays sit above the lane (`z-10`), since ghost notes could otherwise cover the summary card.
- **Cues** (`content/session.ts` `cueSession`): a Cue plays its passes in wait mode, each with the earlier passes
  drawn as ghosts (in their role colours) and playing back underneath, then one final take of the last pass at the
  Cue's `tempo` over everything. Items say where their ghosts come from (`ghostsFrom`) and whether they are heard
  (`accompany`); `withGhosts` in `stores/session.ts` fills them in once every pass is generated for the keyboard. In
  wait mode the backing follows the player: striking a step plays the backing up to the next step. In tempo mode it
  is scheduled on the click's clock. My music uses the same backing at the parts' real pitch. The play view shows a
  CueCard with each pass's status beside the lane; the briefing shows the same card with "Score this cue". Cue
  missions name their passes (`pass` on each item). A test checks that every Cue's passes are the same length.
- **Welcome** (`pages/Welcome.tsx`, `/welcome`): name and level, connect and measure the keyboard (the calibrate
  screen returns to it), the timing check, then a start that suits the level: Crash Course chapter 1, the placement
  test, or the playing warm-up. Every step can be skipped. A fresh install is sent there from the app shell; anyone
  with progress or a calibration from before is marked as onboarded instead. Settings has the name and "Run the
  welcome again". Today greets the player by name.
- **Playing warm-up** (`warmUpSession`): the final check of every main Act I mission in one session. Each mission
  whose check reaches the two-star standard is completed as tested out (`testOuts` on the session record), the way
  Prove it completes one mission. The full Act exam (Cue plus mixed drill, docs/03 §9.6) is still to come.
- The play view exposes `data-target-start`, `data-target-velocity`, `data-playhead` and `data-mode` beside
  `data-target-notes`, so end-to-end tests can play tempo-mode and dynamics exercises properly.
- **Packaging:** `build/icon.svg` (rendered to `build/icon.png`, 1024 px) is the mark on a stage-colour tile;
  electron-builder makes the macOS and Windows icons from it. `desktopName` and `syncDesktopName` link the Linux window
  to its launcher. Built on Linux: the AppImage (run and checked: welcome, samples through `keyline-asset://`,
  SQLite progress), the Windows NSIS installer and an Apple Silicon `.app` zip (both built, neither run). Nothing is
  code-signed, so macOS Gatekeeper and Windows SmartScreen will warn. **Outstanding:** the `.deb` needs a homepage
  and maintainer email in `package.json`; the `.dmg` and signing need a Mac.
- **Act III, The Theme** (`content/act3.ts`): eight missions and Cue III, The Letter (F major, three passes and a
  final take at 66 BPM). The tunes come from the Play System vault's public-domain melody library, written out with
  their rhythms (the vault keeps rhythms only in staff images, and some of its degree shapes are shortened).
- **Melodies over a chord bed:** a melody spec can carry `chords` (a numeral per bar). Notes that belong to the
  bar's chord take its role colour and passing notes stay plain; the bed is voiced below the tune and heard. A
  melody can also be `hidden`, for playing known tunes back by ear.
- **Create exercises** (`generators/create.ts`, `grader/create.ts`): a backing loop plays in tempo mode and the
  player makes up a line over it, briefed as `improvise`, `questionAnswer` or `theme`. `assessCreation` checks only
  what docs/03 §8 allows: every note in the key or scale, a chord note as each chord arrives (when something is
  played there), no empty bars, an open question and a closing answer, a theme that ends at home. Out-of-key notes
  are wrong notes; the other checks count as missed, per bar, so stars work as usual. The play view outlines the
  current chord's in-scale notes on the keyboard and shows the chord above the lane. The teacher's comments come
  from the report (`createFeedback`), never about taste. New concepts: `create.improvise`, `create.questionAnswer`,
  `create.theme`.
- Accompaniments now play by default; an item can still silence one with `accompany: false`.
- `data-create-chord`, `data-create-scale`, `data-create-tonic` and `data-create-last` let end-to-end tests improvise
  to a brief.
- **Act IV, Colour** (`content/act4.ts`): nine missions and Cue IV, Dawn over the Ridge (D Lydian, four passes: pad,
  rising bass, theme, shimmer, then a final take at 70 BPM). Sevenths, ii7–V7–Imaj7 in C, D and B♭, sus chords and
  their resolutions, add9 and 6 chords, slash chords and pedals (both hands: bass plus chord), borrowed chords, the
  epic loop and its cousins in four minor keys, Dorian and Lydian with short tunes over their chord beds.
- **Spread voicings:** chord drills take `voicing: 'open'`: root and fifth at the bottom, the other notes in their
  nearest places above the fifth (Cadd9 is C G D E, F6 is F C D A), placed as low as the keyboard allows and graded
  in the exact octave. On 25 keys they are played with two hands.
- Slash-chord and pedal bass notes are labelled with their note name.
- **Act V, The Score** (`content/act5.ts`): nine missions and Cue V, Main Titles (D minor, five passes all at 84 BPM:
  low strings, string chords, ostinato, horn theme, counter-line). Registers, spacing, four-part strings built in
  passes, doubling, moving bass lines, ostinatos at tempo over the epic loop, brass fifths and spread chords, shaping
  a phrase with dynamics, and building a cue (bass and harmony given, melody and counter-line made up, exportable).
  With it the main campaign is complete: 47 main missions and five Cues.
- **Register:** melodies take `register` (the MIDI note degree 1 sounds at) and passages take `keepRegister`; such
  exercises are never moved to fit and set `octaveHint` instead. The content check allows Act V up to two octave
  presses and requires the music to fit once they are made; earlier Acts must fit as they are. The play view draws
  these passages where the fingers go (written pitch less the octave hint).
- **Octave buttons mid-exercise:** the buttons send no MIDI, so the shift is inferred from notes outside the old
  range. The graders now take the current shift before every note (it used to be fixed when the exercise began, which
  would have marked every note wrong after a press). A key that moves the shift and isn't in the current step isn't
  graded, and the octave message tells the player to press the button and then play their lowest or highest key
  once, which is what lets Keyline see the change.
- **Melodies** can be doubled an octave up or down (`double`), and carry per-note dynamics (`dynamics`: p, mf, f)
  graded against the velocity bands; the step shows Soft, Medium or Loud above the lane.
- **Missions** can draw earlier items as ghosts (`ghostsFrom`, used for four-part strings and building a cue), a Cue
  can run every pass at tempo with no final take (`cueAtTempo`), and `theory` lists Deep Theory chapters shown on the
  briefing as "Theory behind this" (recommended, not required).
- New concepts: `orchestration.register`, `orchestration.spacing`, `orchestration.doubling` and `touch.shaping`, in
  a new `orchestration` family (technique concepts, not tied to a key).
- **Side quests** (`content/side-quests.ts`, `engine/quests.ts`, `components/course/QuestCard.tsx`, `shared/quests.ts`):
  - *Data shape.* A `QuestLine` (id, title, framing, quests) holds `Quest`s: id (`S.major-scale`, never a mission id),
    title, minutes, teacher-voice intro, a `goal` and an `unlock` `Rule`. `QuestGoal` is a union with one member
    so far, `{ kind: 'sweep'; concept; keys }`; later lines add goals (mode quests, trials, melodies) rather than
    new quest types. Quests are not missions: they have no stars and no `mission_progress` row, which means no new
    tables, and so nothing new in backup and restore. `QUEST_LINES` and `QUESTS` are exported beside `COURSE`, and
    **not** in it, so the campaign never evaluates them. Nothing in a mission rule can name a quest (a test checks).
  - *Stages.* A sweep's stage is the tier every one of its keys has reached: bronze (clean once), silver (clean on
    three days), gold (clean at tempo twice); platinum counts as gold. `sweepStage` and `sweepTiers` are in `shared/`,
    so the achievements in the main process and the Course page read progress the same way. The sweep definitions
    (`SWEEPS`: concept and key count) live there too, and `content/side-quests.ts` adds the text; a test keeps the
    two in step.
  - *Playing.* "Play N keys" starts a `practice` session of up to six keys that are below the stage being worked on,
    round the circle of fifths (each major followed by its relative minor), one exercise per key through
    `concept.spec(key)`. Tiers come from the usual recording, so a sweep is just skills being played. A key whose ring
    is still closed is shown dimmed with its ring and is never offered, so a sweep can only be finished after
    Cue III (ring 4); the card says so.
  - *Unlock.* `{ skill: concept, tier: 'bronze', keys: n }`, n being the number of keys the campaign already plays
    the concept in (a test checks it), usually 3. `whatIsMissing` now names the concept ("Needs the major scale at
    bronze in 3 keys") through an optional `conceptLabel` on `ProgressView`.
  - *Course page.* "Side quests" under "Style paths" in the left column, one button per quest line; choosing one
    replaces the Act panel with the line's framing and a card per quest (stages, one chip per key coloured by tier,
    what is left, the play button).
  - *Rewards.* Four achievements: Circle Walker (a sweep at bronze), All the Way Round (every sweep at bronze),
    Steady Hands (silver) and The Golden Circle (gold). XP comes from the practice session as for any drill; a
    bonus for crossing a stage is not built, because it would need the quest list in the main process. Titles are
    the achievements' names.
  - *Decisions.* The sweeps are major and minor scales, major and minor triads on every root, the chords and seventh
    chords of all 24 keys, I–V–vi–IV, ii7–V7–Imaj7 (the course's ii–V–I) and the epic minor loop. The campaign
    teaches I–V–vi–IV in one key and the seventh chords in two, so those two open on that many.
- **Rare modes** (`R.phrygian`, `R.mixolydian`, `R.locrian`, `R.wheel`):
  - *Mode quests.* Each is a 12-key sweep of its scale (Phrygian and Locrian on the twelve minor keys, Mixolydian on
    the twelve major ones, so the key names the tonic) with **first steps**: a new optional `Quest.firstSteps`, four
    guided wait-mode items (the scale on its white keys, the chord that gives the mode away, a short tune over a
    chord bed, a second key), played as a `practice` session from a "First steps" button. Nothing new is gated on them.
  - *Mode wheel.* A new goal, `{ kind: 'set'; skills }`: a list of named skills whose lowest tier is the stage. The
    wheel is the seven white-key modes, each from its own note (`MODE_WHEEL`, in `shared/quests.ts`). It reuses the
    sweep stages, so `sweepStage` takes the list as one entry per skill. Its card says "modes", not "keys".
  - *Unlock.* The three modes open on `{ mission: '4.8' }` as the spec says (the first quest rule that isn't a skill);
    the wheel needs each mode at bronze in any one key, which the first steps give.
  - *Rewards.* The Wheel of Modes (all seven at bronze) and Off the Beaten Mode (the three sweeps at bronze).
  - *Chips* on a quest card carry a `label` (the key, or the mode on the wheel), and `stageText` gives the wording per
    goal kind. No new theory was needed: the scales, `♭II`, `♭VII` and `i°` numerals and `b2`-style melody tokens
    already existed.
- **Other scales** (`O.harmonic-minor`, `O.melodic-minor`, `O.blues`, `O.whole-tone`, `O.octatonic`,
  `O.phrygian-dominant`): each is a 12-key sweep with first steps, like the rare modes.
  - *New theory* (`engine/theory/scale.ts`, tested): `phrygianDominant` joins the seven-note scales. Blues, whole-tone
    and octatonic (whole step first) are six- and eight-note scales given as a letter step and semitones per note, so
    C whole-tone is C D E F♯ G♯ B♭ and C octatonic is C D E♭ F G♭ A♭ A B. Where the letters would need a double sharp
    or flat (F♯ whole-tone), each note takes its plain sharp or flat name instead, flats for F and the flat keys. These
    scales show no finger numbers (the standard patterns are for seven notes).
  - *Keys.* Blues and Phrygian dominant, like Phrygian, are played on the minor keys, so `Em` means E. Whole-tone and
    octatonic belong to a note, not a key, so they are root-keyed like chord shapes: skills are `scale.wholeTone@Db`, the
    twelve major tonics, and exercise titles and skill labels say "C whole-tone scale" and "on C", never "C major".
  - *Melodic minor in full.* The scale spec takes `descend`: with `direction: 'updown'` and `descend: 'naturalMinor'`,
    melodic minor comes down as natural minor (the classical form), keeping each degree's finger. Without it, the
    same notes both ways, the jazz form; both are taught.
  - *Unlock.* Harmonic and melodic minor: natural minor at bronze in 3 keys. Blues: the minor pentatonic at bronze.
    Whole-tone: W.5 (Whole-tone shimmer). Octatonic: T.3 (Diminished sevenths). Phrygian dominant: harmonic minor
    at bronze (its first steps give it). A test checks that any skill a rule names is actually played in enough keys,
    by the campaign or by a quest's first steps.
  - *Rewards.* Beyond Major and Minor (one scale at bronze in all twelve keys) and Every Scale in the Book (all six).
    The Practice builder's scale list gained the four new scales.
- **Chord collection** (`C.augmented`, `C.diminished-seventh`, `C.half-diminished`, `C.ninths`, `C.elevenths`,
  `C.thirteenths`, `C.altered`, `C.quartal`, `C.polychords`):
  - *Two kinds of quest.* Augmented, diminished seventh and half-diminished are 12-root sweeps (the shapes already
    existed). The rest are families played on three roots, C, F and G (`COLLECTION_ROOTS`, in `shared/quests.ts`), as a
    `set` goal: every chord of the family on every root, so ninths are 9 skills. A sweep of every extended chord on
    twelve roots would have been 36 or more skills per quest and little more to learn. Set goals take a `unit`
    ("chord", "mode") for the card's wording. Chips are chart symbols from `chordSymbol`: Cmaj9, G7♭9, D|C.
  - *New chords* (`engine/theory/chord.ts`, tested for spelling, voicing and parsing): maj9, dom9, m9, dom11, m11, maj13,
    dom13, m13; the altered dominants 7♭9, 7♯9, 7♯5, 7♭5; quartal3 and quartal4; and three polychords.
    Extended chords are voiced as a pianist plays them: no fifth (and no eleventh) in a thirteenth, no third in a
    dominant eleventh. The tones are listed in the order they stack, so `voiceClose` builds them upwards.
  - *Polychords* are qualities of their own, a major triad on the root plus a second major triad (D over C, B♭ over C,
    F♯ over C), written `D|C` so they are not mistaken for slash chords (`C/E`). `polychordUpper` gives the upper root.
    The upper triad of F♯|C is stacked in second inversion so that the whole chord spans 18 semitones and fits 25 keys.
  - *Chords that don't fit.* A thirteenth from B is wider than 25 keys can hold from its root. `placeChord` now turns
    a chord that can't stand in its requested position into the first inversion that fits, and the exercise names it
    (the prompt says "first inversion", the symbol shows the bass). A test checks that every quality from all twelve
    roots fits 24 semitones.
  - *Symbols and the glossary.* `parseChordSymbol` reads the new suffixes (9, m9, maj9, 11, m11, 13, maj13, m13, 7♭9, 7♯9,
    7♯5, 7♭5, quartal), so they work in progressions typed in My music. The glossary gained ninths, elevenths,
    thirteenths, altered dominants, quartal chords and polychords, and `terms.ts` maps each new quality to them.
    Numerals (`V9`) are not extended; the harmony lab will decide if it needs them.
  - *Unlock.* Dominant seventh at bronze for the dim7, half-diminished, ninth and altered quests; major triad in 3 keys for
    augmented and polychords; sus4 for quartal; the dominant ninth (met in the ninths' first steps) for elevenths and
    thirteenths.
  - *Rewards.* Chord Collector (one family finished) and The Whole Collection (every family and all three sweeps).
- **Harmony lab** (`H.secondary-dominants`, `H.tritone-substitution`, `H.neapolitan`, `H.augmented-sixth`,
  `H.modulation`, `H.reharmonising`):
  - *New numerals* (`engine/theory/numeral.ts`, tested): `V7/V`, `V/ii`, `vii°7/V` (the chord of another degree's own key,
    read with that degree as tonic); `N` and `N6` (the Neapolitan, a major triad on ♭II, N6 in first inversion);
    `It+6`, `Fr+6`, `Ger+6` (three new chord qualities written on ♭VI, always in root position so the ♭6 is the
    bass); and `subV7` (a dominant seventh on ♭II; `♭II7` already worked). `Chord` gained an optional `inversion` that
    voice-leading respects, which is how N6 stays a sixth chord and an augmented sixth stays on its bass.
  - *Modulation in a progression.* A step may name its key: `G:ii` is the ii of G major, whatever key the progression began
    in (`Am:V7`, `Cm:i`). The exercise shows such steps, and the special numerals, as they were written, since
    `numeralOf` cannot write them back. The skill is recorded under the key the progression starts in.
  - *Quests.* Secondary dominants, tritone substitution, the Neapolitan and the German sixth are 12-key sweeps (the
    sweeps' concepts are new catalogue progressions). Modulation (five moves from C: to the dominant, subdominant,
    relative and parallel minor through a pivot, and a pop lift with none) and reharmonising (one tune over plain,
    secondary-dominant and tritone-substitute chords) are sets. The reharmonising set plays the three chord
    sequences; the tune itself is in the first steps, as melodies over a chord bed.
  - *Unlock.* Secondary dominants open after D.3; tritone substitution on ii7–V7–Imaj7 in 2 keys; the Neapolitan on
    i–iv–V–i; augmented sixths on the Neapolitan; modulation on the chords of a key in 3 keys; reharmonising on both
    secondary dominants and tritone substitution at bronze. The reharmonising set and the secondary-dominant sweep share
    one skill (I–V7/V–V7–I in C).
  - *Glossary* gained the Neapolitan chord, augmented sixths and tritone substitution; the augmented sixths are
    written with a space ("A♭ Ger+6"). *Rewards:* In the Lab and Harmony Nerd.
- **Ear trials** (`E.intervals`, `E.chords`, `E.progressions`, `E.dictation`):
  - *Recognition is answered on the keyboard.* The app has no way to answer other than by playing, and the course already trains the
    ear that way (hidden exercises: heard first, notes and chord names shown only afterwards). So a rung is "hear it, play
    it back", and the proof that you heard an interval or a chord quality is that you found it. Interval, chord and
    progression specs (and the echo) gained `hidden`; hidden intervals and progressions are graded by pitch class.
  - *Skills.* Each rung is a skill that plays six (or four chords) of its kind: `ear.interval.M3`, `ear.chord.dim7`,
    `ear.progression.I-V-vi-IV@C`, `ear.dictation.5@G` (an echo with `dictation: true`). They are handled by
    `specForSkill` and named by `skillLabel`, so they also come back through review and the daily tasks.
  - *Ladders.* Each is a `set` goal, easiest rung first (the order is the order in which the sessions take them, six at a
    time): twelve intervals, nine chord qualities, six progressions and six dictation lengths in different keys. Cards
    say "intervals", "chords", "progressions" and "phrases". Each has first steps and teacher-voice advice on how to
    listen (a tune for each interval).
  - *Unlock.* Intervals open after 1.8; chord qualities on the major triad in 3 keys; progressions on I–V–vi–IV; dictation
    on the echo in 2 keys. *Rewards:* Good Ear (one ladder) and Big Ears (all four).
- **Tempo trials** (`T.major-scale`, `T.minor-scale`, `T.chords-of-c`, `T.pop-loop`, `T.epic-loop`):
  - *Best tempo is now stored.* `SkillProgress.bestTempo` (`skill_state.best_tempo`) is the fastest tempo, in BPM, at which a skill
    has been played clean with at least 90% of notes on time; `ExerciseRecord.bpm` carries it from the play view. The
    column is added to a database that lacks it (`alter table`, checked by a test that builds an old one), and a backup
    without it still restores (it reads as null). This is the "best tempo clean" docs/03 §9.1 lists and had not been kept.
  - *A bug fixed on the way.* Tempo mode never graded timing for most exercises: `strictness.timing` was only set by rhythm and
    touch generators, so `onTime` was undefined and `tempoClean` stayed 0 for scales, chords and progressions. Gold was
    out of reach for them. The player now always grades timing in tempo mode (`usePlayer`), which also makes the 3★
    "inside the window on tempo exercises" rule hold for any exercise played in tempo mode.
  - *Goal.* A third goal kind, `{ kind: 'trial'; skill; rungs }`: one skill and a ladder of tempos, slowest first. The
    chips are the rungs ("60 BPM"), cleared (shown gold) once the best tempo reaches them; bronze is a third of the rungs,
    silver two thirds, gold all of them. "Play at 80 BPM" is two goes at the next rung, in tempo mode at that tempo, so
    a rung also counts twice towards the skill's gold. The player can slow the tempo in the play view; what counts is the
    tempo actually played. `ProgressView.skillTempo` is the new read.
  - *Trials.* Major scale in C and natural minor in A (60 to 160 BPM, a note to the beat); the chords of C, I–V–vi–IV in C
    and the epic loop in A minor (60 to 120). Each opens on its concept at bronze.
  - *Rewards.* On the Beat (a third of a trial), Full Speed (a whole trial) and Metronome Mind (all five).
- **Melody library** (`content/melodies.ts`; `M.ode-to-joy`, `M.twinkle`, `M.frere-jacques`, `M.amazing-grace`, `M.silent-night`):
  - *Tunes as data.* A `Tune` is an id, title, source, degree tokens, a chord per bar and a line of teaching. Each is a
    catalogue concept (`melody.tune.<id>`, made from `TUNES` in `engine/concepts.ts`) played in every major key as a
    12-key sweep; the melody spec's new `tune` field records that skill alongside `melody.degrees`. The chord bed under
    the tune is heard and colours the chord notes, as in Act III. A pick-up is written as a bar of rest ending in the
    pick-up (as Amazing Grace already was), so the bars and chords line up.
  - *Range limit.* A tune must fit 25 keys from all twelve tonics without the octave buttons, so it can span at most 13
    semitones (24 minus the 12 other tonics). Auld Lang Syne (a fifth below the tonic to a sixth above) and the last line of
    Frère Jacques (the dip below the tonic) don't, so Auld Lang Syne is left out and Frère Jacques ends after
    "Sonnez les matines". A test checks every tune in every key.
  - *What is in and out.* The vault holds twenty tunes as degree shapes only; the rhythms are in its staff images. This
    commit writes out the five that Act III had already written out or that are well known (Ode to Joy and its
    answer, the full Twinkle form, Frère Jacques, Amazing Grace, Silent Night). The rest, and the minor-mode and
    exotic-scale tunes (Greensleeves, Scarborough Fair, Hava Nagila, Sakura), need their rhythms checked against the
    engravings, and are still to add. Adding one is a `Tune` entry and its id in `TUNE_SWEEPS` (`shared/quests.ts`).
  - *Unlock.* The melodies from degrees, at bronze in 2 keys (Act III teaches them). *Rewards:* Songbook (one tune in all twelve
    keys) and The Whole Songbook (all of them).
- **Hardware branches** (`content/hardware.ts`, `HARDWARE_BRANCHES`): an `Act` with `hardware: <keys>` and a path letter, ids 201 and up, mission ids
  `L.1`… (Two Hands). They are in `COURSE` after the style paths, so the campaign evaluates them, but every
  mission of a branch carries `minKeys`, which makes it "hardware" ("Needs 37+ keys") on a smaller keyboard and never
  "Up next". The first mission of a branch overrides the default unlock, so it lists `minKeys` itself beside the
  mission it waits for. The Course page has a "Hardware branches" section under the style paths, the badge
  appears on a locked mission's row and under the branch's name, and the briefing says so.
  - *Tests.* A mission is generated on the keyboard its `minKeys` implies (37 keys is 36–72, 61 is 36–96, 88 is 21–108), the
    25-key walk through the course leaves exactly the hardware missions, and an 88-key walk finishes everything.
  - **Two Hands** (opens after 2.9, needs 37): `progression` takes `bass: 'root' | 'octave'`, a left-hand root under every
    chord that doesn't name its own bass (`C/E` keeps its E), with the octave below as well when the keyboard goes that low. The
    exercise shows the plain numeral then, since a figured inversion (IV64) would describe the right hand and not the
    bass. Missions: a root under every chord; bass octaves (`melody` with `double: 'down'` and a `register`); both hands
    through I–V–vi–IV; both hands in the minor; a bass line that walks (slash chords, `V/7`, `I/5`).
  - **Piano Sketch** (opens after Cue III, needs 61): a new generator, `sketch` (`engine/generators/sketch.ts`): a tune
    from the melody library in the right hand and a left-hand accompaniment, one chord per bar, as a single exercise in
    which notes struck at the same moment are one step, so both hands are played together. The patterns are `block`
    (the chord once a bar), `rock` (an Alberti bass: lowest, highest, middle, highest, a tone to the beat) and `arpeggio`
    (rising). The tune sits in the upper half of the calibrated range, from the tonic at or above its middle, and the
    left hand below it; every tune, key and pattern is tested on 61 keys. The tunes are the library's
    (`TUNES`), so a pick-up bar still lines the chords up. Concepts `sketch.block`, `sketch.rock` and
    `sketch.arpeggio` carry a new `minKeys` (the concept test checks them on 61 keys). Missions: a tune over chords, the
    rocking left hand, arpeggios under a melody, three ways to play one tune, and sketching an idea in one take (the last
    exercise runs in tempo mode at 66 BPM). Reviews of these skills need the big keyboard; `dueSkills` does not yet skip
    them on a small one.
  - **Orchestral Reduction** (opens after Cue V, needs 88): two generator additions. A chord drill's `voicing: 'wide'` is the spread
    voicing with the root doubled an octave up (no lower than A1; it falls back to the spread voicing where there is
    no room). `reduction` plays the passes of a Cue as one exercise: each pass is generated as it would be alone, moved by whole
    octaves so that its middle note lies nearest a register given in MIDI (`at`: basses around E2, violas around G3,
    a violin around D5), and notes that start together become one step, with identical notes merged. The registers
    are in the mission data; the passes are the Cue's own item specs, imported from Acts III to V so they cannot drift.
    (Without `at`, the passes would each sit where `finish` puts them, which is near the middle of the keyboard and on
    top of one another.) Missions: wide triads, wide sevenths, and The Letter (Cue III), Dawn over the Ridge (Cue IV) and
    Main Titles (Cue V) reduced to two hands: the lower parts, then every pass, then at the Cue's tempo. The
    `orchestration.reduction` concept needs 88 keys.
- **Act exams** (§9.6): `examSession(act)` in `content/session.ts` is the playing warm-up generalised: the final check of every
  main mission of an Act, one after another, as a test-out session (`testOut`), so each mission whose check reaches the
  two-star standard is completed at 2★ (half XP, skills to bronze in the keys played). The Act I warm-up is now
  `examSession(ACT_1)` with its own title. The Course page offers "Take the Act N exam" on a main Act that is open (or
  waiting only on a Crash Course chapter) and has missions below 2★. **Decision:** the spec has the exam be the Cue plus a mixed
  drill, passing it completing the whole Act. The Cue is a session of its own (passes with ghosts, a final take), and the drill
  and the Cue can't share a session without breaking the Cue card's pass numbering, so the exam is the drill and the
  results screen goes straight on to the Cue ("On to The Letter") once every mission is proved. Proving the missions
  is what opens the Cue; passing the Cue still opens the next Act and ring, as before.
- **Weekly challenge** (§9.10; `engine/weekly.ts`, `useWeekly`, a panel on Today): one core concept across one ring of keys or the whole
  circle, set for the week that begins on a Monday (weeks are named by that date). The challenge is a pure function of the week,
  the player's progress and the open rings, so every window agrees on it: it rotates through the core concepts the
  player has already begun (major and natural minor scale, the chords of a key, I–V–vi–IV, major triads, the epic
  loop) and through the open rings, finishing each cycle on the whole circle once ring 4 is open. A key counts once the skill has a
  clean day (`cleanDays`) inside the week, so nothing new is stored while playing. "Play the N keys left" is a
  `practice` session of the keys still to do. Finishing pays 100 XP for a ring and 200 for the circle, once:
  `ProgressBridge` claims it and `claimWeekly` in the main process writes a `weekly:<Monday>` counter and an XP ledger row
  in one transaction, so two windows, or asking twice, cannot pay twice. Both go through the existing counter and ledger
  tables (so backups and reset already cover them). Achievements: Challenge Accepted and A Month of Mondays.
- **Instrument rewards** (§9.9; `audio/instruments.ts`, Settings): the celesta (Cue III, 3.C) and the choir (Cue V, 5.C) appear in the Instrument
  list once their Cue is at 1★, and Settings says which Cue unlocks the ones still shut. Two achievements: Bells in the Score and
  The Voices Join. **Decision:** neither sample library the app uses has a celesta or a choir (tonejs-instruments, the Versilian
  library), so, rather than wait, each is a blend of real samples from tonejs-instruments (CC BY 3.0, already credited): the
  celesta is the xylophone from G4 up over the harp below, with a short attack and a long release; the choir is the
  harmonium with a slow attack (0.28 s). They are labelled "Celesta" and "Choir" and are stand-ins. A real celesta or choir
  sample set (CC0 or CC BY) would replace the zones in `INSTRUMENTS` and the manifest entries and nothing else. The
  xylophone and harmonium samples (46 files) were added to `samples.manifest.json` with their checksums; `pnpm samples`
  fetches them.
- **Left-hand mode** (Settings, `leftHand`): scales and five-finger lines default to the left hand: the title says "left hand", scales
  take the left-hand fingering and five-finger lines are numbered from the little finger (5 4 3 2 1). `GenContext.leftHand` carries it, set
  from the settings by the session store, Practice and the briefing; a spec that names a hand keeps it, and Practice's
  hand choice starts from the setting (and follows it when it changes). Left-hand scale fingering is still only generated
  for the keys where the standard 5-4-3-2-1-3-2-1 pattern fits (thumbs on white keys, white tonic); other keys show no
  numbers, with the usual note saying so, rather than guess. Chords, progressions and tunes are not mirrored: they have no
  hand until the hardware branches ask for both.
- **Deep Theory editing pass, first portion** (the six Harmony chapters behind the harmony lab: secondary dominants, tritone
  substitution, the Neapolitan sixth, augmented sixths, modulation, reharmonisation). The pass is meant to be edits in
  the vaults, but the vaults are outside the repository (no history, so a bad edit cannot be undone), so the openings live in
  `app/content/deep/v1-05.10.md` and the like: `pnpm theory` replaces the vault's "In one line" abstract, which the parser
  drops, with that file, keyed by vault and note order, and leaves everything else of the note as it is. Each opening says where the
  chapter is going and what to listen for. Moving one into its note and deleting its file gives the same result, so nothing
  is lost if the vaults are edited later. The harmony-lab quest cards now list "Theory behind this" (`Quest.theory`), linking
  these chapters. Still to do: the same for the other Deep Theory parts (about 40 chapters: the 26 per-key notes under Harmony, the 26 key notes of the Play System (which repeat one template and may be better done by a change to the template), and the Reference tables, which are tables rather than prose), the chapters on chromatic
  mediants, clusters and the minor-major seventh, and the clipped table-summary sentences inside chapters.
- **Deep Theory, finished as far as openings go.** Every one of the 205 chapters now opens in a teacher's voice:
  - the 140-odd hand-written openings in `app/content/deep/` (keyed `v1-` or `v4-` and the note's number), covering every concept
    chapter, the interval and chord-type notes, the modes, the Play System's system and chord-role notes, the two key
    indexes and the Reference tables;
  - the 50 notes on single keys (Harmony's 05.20.x and the Play System's major and minor keys) get theirs from the importer
    (`keyNoteOpening`): the key's own summary line turned into a sentence (name, key signature, relative minor), then
    what the note covers, taken from the note's own headings, so it cannot drift from the note.
- **Chapters written for Keyline** (`app/content/deep/new/`, in the vault's dialect, with live figures): *Chromatic Mediants* (05.11.1,
  Harmony), *Clusters* (04.08.1) and *Minor-Major Seventh* (04.11.12), both in Chords. A file there joins the part whose
  folder number matches its own (`05.11.1 …` joins `05 Harmony`, after `05.11`) and takes part in wikilinks, ids (`dt.v1-05.11.1`),
  ordering and the "Builds on" lists like a vault note, so it can move into a vault unchanged. The Mood Codex entries
  for ♭VI, III and the cluster now link them (their "no chapter yet" notes are gone), the glossary entries for the chromatic
  mediant and the cluster point at them, and there is a new glossary entry, `m(maj7)`, which `terms.ts` uses for the
  minor-major seventh chord. The Tension and Wonder paths list them under "Theory behind this".
- **Not done: the prose inside chapters.** Some chapters still read in the vault's clipped, table-summary style below their openings.
  Fixing those means editing the vaults (outside the repository, no history), or an overlay of replacements per passage; neither
  was done.
