# Keyline: Next Version (v0.2) Plan

Status: proposal, 2026-11-02. Nothing here is built yet. It follows a review of the first version's hooks and
retention (see §1) and sets out five improvements, a sound-sourcing plan, and a build order.

## 1. Why this version

v0.1 teaches well: skills are tracked per key, tiers need repeated clean play, and spaced review brings weak skills
back. What it lacks is a *reason to return*. Progress changes numbers (XP, ranks, badges) but little of what the
player hears or can do. Three risks follow:

- **The first session** asks for setup and reading before the player makes music, and most drop-off happens there.
- **Drills repeat.** "Play this chord in key N" is graded well but looks the same from day to day.
- **The reward track is flat.** Instrument unlocks use stand-in samples, so the strongest reward under-delivers.

v0.2 turns progress into something the player can *hear and keep*, and makes the instruments the spine of it.

## 2. The five improvements

| # | Feature | Player-facing promise | Size |
|---|---|---|---|
| A | **First-session redesign** | You are playing a real tune within 90 seconds | S |
| B | **The Orchestra: real sounds and instruments as a system** | Every unlock changes how your music sounds | L |
| C | **Your Film** | You score one film with your own playing, and watch it grow | L |
| D | **The Key Map** | 24 territories to claim, one per key | S |
| E | **Flow: combo and dynamic backing band** | Playing well makes the music itself richer | M |

Order of build: **A → B → D → C → E**. B before C because the Film plays its layers through the instruments.
D is small and sits on existing data, so it can ship alongside B.

---

## 3. A: First-session redesign

**Problem.** Calibration, the Crash Course and MIDI set-up come before any music.

**Design.**
1. *Hook first.* After a short welcome, the lane shows a four-note tune (two bars) that the player plays by wait
   mode, with a warm backing chord underneath. No grading beyond "right note".
2. *Name it.* The tune is the first line of the player's film (see C), so the session ends with "that's the opening
   of your film", and a recording of it is stored.
3. *Lazy set-up.* Calibration runs the first time timing matters (the first tempo-mode mission), not at launch.
   If a keyboard is not connected, the on-screen keyboard works for the hook.
4. *Crash Course on demand.* Chapters stay as "Read first" gates only where a mission needs them, and Today offers
   them as short optional reads.

**Done when.** A new user with a MIDI keyboard reaches a played, stored first take in under two minutes, with no
settings page visited. Verified by the Playwright run with a fresh `--user-data-dir`.

## 4. B: The Orchestra (real sounds, instruments as a system)

### 4.1 Sound sources (researched 2026-11-02)

Licences below come from public listings and project pages found in this review. **They must be confirmed against
each pack's own licence file before anything ships** (task B0). Redistribution rules differ: some licences allow use
inside a product but not redistributing the raw samples "as is", and Keyline does ship samples inside the app.

| Source | What it offers | Licence as reported | Fit for Keyline |
|---|---|---|---|
| [VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/) | Chamber orchestra: strings, brass, woodwinds, percussion, harp, celesta, about 1.9 GB of 24-bit WAV in the full download | CC0 (public domain) | **Primary orchestral source.** No attribution or redistribution limits. Needs trimming and compression. |
| [VCSL (Versilian Community Sample Library)](https://github.com/sgossner/VCSL) | Dozens of orchestral, world and experimental instruments, plus a Keys set (grands, uprights, harpsichords) | CC0 | **Primary source for variety:** choir, organs, world and percussion instruments. Needs an instrument audit. |
| [Salamander Grand Piano](https://github.com/sfzinstruments/SalamanderGrandPiano) | Yamaha C5, multisampled | CC BY 3.0 (some projects claim public domain from 2022; unverified) | Already in use. Keep the attribution in `resources/CREDITS.md`. |
| [Sonatina Symphonic Orchestra](https://www.synthtopia.com/content/2011/01/31/free-creative-commons-orchestral-sample-library-sonatina-symphonic-orchestra/) | Full orchestra with articulations (SFZ) | Creative Commons Sampling Plus 1.0 (reported: commercial use allowed, but not to advertise anything but the work made from it) | Good for articulations (staccato, pizzicato, tremolo). **Verify the licence text and upstream sources** (it draws on Iowa and Philharmonia recordings). |
| [University of Iowa Musical Instrument Samples](https://theremin.music.uiowa.edu/MIS.html) | Clean single-note recordings, three dynamics, woodwinds, brass, strings, percussion | Free; reported as unrestricted in use, but not for resale "as is" | Useful gap-filler for single instruments (oboe, bassoon, saxophone). Check the current page. |
| [Philharmonia Orchestra samples](https://philharmonia.co.uk/audio-sound-samples/) | Orchestral notes at several dynamics and playing styles | Free to use; a mirror lists CC BY-SA 3.0 and bars selling the samples "as is" | **Risky for bundling** (share-alike). Prefer VSCO and VCSL unless the licence is confirmed. |
| [MuseScore_General](https://musescore.org/en/handbook-sound-and-playback/soundfonts) | General MIDI SoundFont | MIT (per the MuseScore handbook) | A fallback for any instrument no other pack covers, at lower quality. |
| FreePats | Per-instrument SoundFonts and SFZ | **Mixed per file**: CC BY, CC BY-SA, GPL and public domain | Use only items checked one by one. |
| tonejs-instruments (current) | The v0.1 strings, winds, brass, harp | CC BY 3.0 | Keep until replaced; credit stays in `CREDITS.md`. |

**Recommendation.** Build the Orchestra on **CC0 sources first** (VSCO 2 CE and VCSL), keep Salamander for the piano,
and use the other sources only after their licences are confirmed in writing. This avoids attribution and
share-alike obligations in the installer.

**Not recommended for now:** paid libraries (Spitfire Labs/BBC SO and similar). They are not redistributable inside
an app. A licensed commercial library could be a later, separately negotiated "final unlock".

### 4.2 Technical plan

- **Format and size.** Convert source WAVs to a compressed format (Opus or AAC, mono where possible), keep 3–4
  sampled notes per octave and let the sampler repitch. Target **under 4 MB per instrument**, so a pack downloads in
  seconds.
- **Packs, downloaded on unlock.** The installer keeps the piano and a small starter set (current size 34 MB). Other
  instruments live as packs in `userData/packs/<id>/`, fetched from a static host when unlocked (or bundled in a
  "full" build for offline users). Each pack has a manifest: `id`, `version`, `size`, `sha256`, `licence`, `credit`.
  Verify the hash before use. Fall back to the starter sound if the download fails.
- **Credits generated, not hand-kept.** Each pack's manifest feeds an in-app **Sound credits** page and
  `CREDITS.md`, so attribution never lags the content.
- **Lazy loading.** Decode a pack only when the instrument is selected or a Film layer needs it, and release
  buffers when idle. Test first-note latency on a pack with long samples (target under 30 ms after load).
- **Articulations.** An instrument can have several sample sets (`sustain`, `staccato`, `pizzicato`, `tremolo`,
  `muted`). The player picks one, or a mission requires one.

### 4.3 Game design: instruments as a system

1. **Sections and players.** Strings are hired by section (violins, violas, cellos, basses), woodwinds and brass
   individually. Each instrument has a *range card* (where it sounds best, where it struggles), taken from the
   Orchestration chapters, so unlocking one also teaches its register.
2. **Earned in three ways.** (a) Campaign Cues (existing: celesta from *The Letter*, choir from *Main Titles*),
   (b) skill groups reaching Gold (for example, left-hand chord skills hire the bass), (c) side-quest lines and
   secrets. No instrument is only a reward for time spent.
3. **Articulations as skills.** Staccato, pizzicato, tremolo, legato and muted brass each unlock by passing a
   matching exercise on that instrument.
4. **Studio upgrades.** Spend *Studio credit* (earned from Cues and Commissions, never bought) on room reverb, mic
   position and a mix console. They change the whole mix, and the cost curve gives long-term goals.
5. **Instrument quests.** "Write a countermelody for the cellos" is a short playable task whose pass unlocks an
   *expressive mode* for that instrument (for example, vibrato from mod wheel or velocity).
6. **The Orchestra view.** A seating chart of the orchestra. Seats stay empty until earned, hovering a seat plays
   the instrument and shows its range card, and the sections light up as they are used in the Film.

### 4.4 Tasks

- B0: Licence audit, written down per pack (copy of each licence file in `resources/licences/`). Blocks B1.
- B1: Sample pipeline script (`scripts/build-packs.mjs`): trim, normalise, loop where needed, encode, write the
  manifest. Reproducible from the source folders.
  First version is in (`app/scripts/build-packs.mjs`, reads an SFZ, keeps the middle velocity layer per note, trims to
  5 s, mono Opus at 48 kbps). Test results from VSCO 2 CE: oboe 0.34 MB (9 notes), trombone 0.31 MB (11), solo violin
  0.54 MB (15), against the 4 MB target. Still to do: normalising, looping for held notes, and listening checks.
  A batch of 18 more VSCO 2 CE instruments (string sections, pizzicato, tremolo, clarinet, flute, bassoon, piccolo,
  horn, trumpet, tuba, harp, timpani, glockenspiel, tubular bells, organ) came to 7.7 MB in all, so the whole
  orchestra is about 9 MB at these settings. That is small enough to **bundle in the installer**; download-on-unlock
  (B2) is then optional and the hosting question (§11, 2) matters less. `Contrabass-KS.sfz` is a keyswitch map and
  fails; use `ContrabassSusVB.sfz`.
- B2a (done 2026-11-02): **bundled packs.** `build-packs.mjs --all <vsco2-folder>` builds 40 packs (22 MB, 462 notes) into
  `app/resources/packs/` and `audio/packs.json`; the sampler reads them next to the downloaded tonejs set, and
  `electron-builder.yml` ships them. 34 new instruments appear in Settings (string sections and articulations, winds,
  muted brass, harp, tuned percussion, organs, uprights). Not yet listened to.
- B2b (done 2026-11-02): **VCSL packs.** `--all <vsco2> <vcsl>` also builds 32 packs from VCSL folders (two grands, two
  uprights, three harpsichords, two organs, two harps, tenor sax in three articulations, four recorders, ocarina,
  harmonica, vibraphone, balafon, marimba, chimes, wine glasses, kalimba and more). 72 packs, 1058 notes, 50 MB in all;
  every note decodes in the running app. `--only id,id` rebuilds a few. Still missing: a true celesta and a choir.
- B5a (done 2026-11-02): **unlock rules and the Orchestra page**, reordered the same day so the orchestra is built in
  order: strings first (violins, violas, cellos, basses, then all together, then pizzicato, tremolo, spiccato),
  woodwinds in score order (flute, oboe, clarinet, bassoon, piccolo), brass (horn, trumpet, trombone, tuba, then mutes),
  then percussion, with the choir after the last of it; a test holds that order. The player can pick any unlocked
  instrument from Settings, the Orchestra page or a picker in the play view. New instruments are marked (a count on the
  Orchestra sidebar item, a notice on Today, a New badge on the card) until the player has looked.
  Original wording: `audio/unlocks.ts` gives 68 of the 78 instruments a rule:
  pass a mission or Cue (most of them, spread over the Acts and style paths), reach a level, or reach a tier in a group of
  skills. Ten are free from the start. The Orchestra page (sidebar, Library) lists them by family with a Hear button, a
  Use button, and how to earn what is locked. Settings only offers unlocked instruments. Still to do: a celebration when
  one unlocks, range cards, articulation unlocks tied to skills, and Studio upgrades (B5b, B6).
- B2: Pack manager in the main process (download, verify, cache, fall back) and a loader in `audio/instruments.ts`.
- B3: Replace the celesta and choir stand-ins; add harp, oboe, bassoon, trombone, tuba, timpani, glockenspiel,
  organ and the string sections. Check each against its range card.
- B4: Articulation sets and the picker; at least pizzicato, staccato and tremolo strings.
- B5: Orchestra view, range cards, and the unlock rules (skill-group and quest triggers).
- B6: Studio upgrades (reverb, mic position) and the credit economy.
- B7: Sound credits page, generated from manifests.

---

## 5. C: Your Film

### 5.1 Concept

The player scores one short fictional film, one **reel per Act**. Each reel is built from takes the player has played.
As skills and instruments unlock, the reel gains layers. The course finishes with a **Screening** of all reels.

### 5.2 Data

- **Takes are stored as MIDI-like events, not audio.** `engine/take.ts` already captures events and `takesToMidi`
  exports them. Persist the best take per Cue and per reel moment in SQLite (`takes` table: `id`, `reel`, `slot`,
  `source`, `events` JSON, `tempo`, `created_at`, `score`). Event data is tiny, so storage is no concern.
- **Because the take is MIDI, it is re-rendered with any instrument.** When the player unlocks strings, the reel's
  old piano take can be played through them. This is what makes unlocks audible in past work.
- **Layers.** A reel is a stack of lanes (`melody`, `bass`, `pads`, `strings`, `brass`, `choir`, `percussion`). A lane
  is filled by a stored take, or by a *generated* part the engine writes from the player's chords (using the existing
  `progression.bass` and voicing generators). Lanes unlock with matching skill tiers.
- **Film content.** Each reel has a name, a one-line scene, and a mood that picks its style (Wonder, Tension and so
  on, matching the style paths). Scenes are title cards plus simple animated stills (CSS/SVG), so no video licensing
  is needed.

### 5.3 Flow

1. Finishing a Cue stores the take for that reel.
2. The reel screen shows the lanes: filled, available (needs a skill), or locked. Tapping an available lane starts a
   short "add this layer" mission, with the reel playing underneath.
3. The player can replay a reel at any time, compare it with **their first take** (the *then and now* view), and
   export it as `.mid` (existing) or as a rendered audio file (new, via offline rendering).
4. At the end, the **Screening** plays all reels in sequence with title cards and credits, including the player's
   name, instruments, and the date.

### 5.4 Tasks

- C1: `takes` table, migration and store methods; save the best take from Cue and first-session play.
- C2: Render path: play a stored take through any instrument and layer several at once.
- C3: Lane model, unlock rules from skill tiers and instruments.
- C4: Reel screen and "add this layer" missions.
- C5: Then-and-now player.
- C6: Audio export via offline rendering.
- C7: Screening.

**Risk.** Audio export needs an offline render of the sampler. If that is costly, ship C1–C5 and Screening first and
export later.

---

## 6. D: The Key Map

**Design.** The 24 keys (12 major, 12 minor) sit around the circle of fifths. Each is a territory:

| State | Condition | Look |
|---|---|---|
| Fogged | no skill in the key | hidden |
| Seen | any Bronze skill in the key | outlined |
| Claimed | Silver on the key's core skills (scale, tonic triad, I–IV–V) | filled |
| Fortified | Gold | glowing |
| Crowned | Platinum | flag |

The data already exists: skills are stored as `concept@key`. Add a `keyTerritory(key, skills)` function to
`shared/rules.ts`, test it, and draw the map on the Course page, with a progress count ("11 of 24 claimed").

**Hooks.** Today suggests "Claim A♭ major", and a fogged key the player has not touched is a visible goal. Claiming
all 24 is an achievement and a Film layer (the *Modulation* reel).

**Tasks.** D1 rule and tests; D2 map UI; D3 Today suggestion; D4 achievements.

---

## 7. E: Flow

**Design.**
- **Combo.** Consecutive clean notes build a multiplier (visible as a glow on the lane). A miss resets it, with a
  small grace so one slip does not erase a long run.
- **Dynamic backing.** In practice and Cue modes, the backing starts bare (a pad and bass). Each combo threshold adds
  a layer (hat, strings, brass swell). A miss thins it. The player hears the music improve as they play well.
- **No effect on grading.** Combo is feedback and a score bonus only. Tiers still depend on clean, repeated play, so
  flow cannot be gamed to pass a skill.
- **Accessibility.** An option to turn off glow and dynamic layering, and a fixed backing mode for players who find it
  distracting.

**Tasks.** E1 combo model in `usePlayer` with tests; E2 layered backing in the audio engine; E3 lane effects; E4
setting to turn it off.

---

## 8. Supporting items (smaller, build alongside)

- **Welcome-back session.** After a gap, offer a 3-minute review instead of the full due list.
- **Mutation drills.** Variants of existing exercises: find what changed, call-and-response, complete the pattern.
- **Mentor cast** (writing task, later): three characters with short messages at gates and clears.
- **Prestige** (later): replay the course in a new style once the Film is done.

## 9. Milestones

| Milestone | Contents | Exit check |
|---|---|---|
| M0 | B0 licence audit; first-session hook prototype | Licences recorded; hook plays in a fresh profile |
| M1 | A, B1–B3 | New user hears the hook within two minutes; strings, winds, brass and harp are real samples |
| M2 | B4–B7, D | Instruments unlock by rules; Key Map visible and correct |
| M3 | C1–C5 | A Cue's take is stored, replays through unlocked instruments, and the then-and-now view works |
| M4 | C6–C7, E | Screening plays; flow mode behaves |
| M5 | Welcome-back, mutation drills | Retention review (see §10) |

Each milestone ends with the usual checks (`pnpm lint`, `typecheck`, `test`, `build`) and a Playwright run of the new
flow with screenshots.

## 10. How we will know it works

Before building, find two or three beginners who have not seen the app and watch their first session. After M1 and M3,
repeat. Track locally (no network), with an opt-in export: time to first played take, sessions in the first week, days
until the third session, and the point where players stop. If the numbers do not move, change the design, not the
count of features.

## 11. Open questions for the product owner

1. Is the app **commercial**? That decides whether Creative Commons Sampling Plus or share-alike sources are usable,
   and whether attribution pages are enough.
2. Where do instrument packs **download from** (a static host you control), and is an offline "full" build wanted?
3. Should **audio export** of the Film (not just `.mid`) be in scope for v0.2?
4. Appetite for a **paid premium library** as a final unlock, if licensable?
