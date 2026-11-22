# Keyline: Next Version (v0.2) Plan

Status: plan, updated 2026-11-02. The sound packs and instrument unlocks (part of B) are built; everything else is still
to do. It follows a review of the first version's hooks and retention (see §1) and sets out six improvements, a
sound-sourcing plan, and a build order.

## 1. Why this version

v0.1 teaches well: skills are tracked per key, tiers need repeated clean play, and spaced review brings weak skills
back. What it lacks is a *reason to return*. Progress changes numbers (XP, ranks, badges) but little of what the
player hears or can do. Three risks follow:

- **The first session** asks for setup and reading before the player makes music, and most drop-off happens there.
- **Drills repeat.** "Play this chord in key N" is graded well but looks the same from day to day.
- **The reward track is flat.** Instrument unlocks use stand-in samples, so the strongest reward under-delivers.

v0.2 turns progress into something the player can *hear and keep*, and makes the instruments the spine of it.

## 2. The six improvements

| # | Feature | Player-facing promise | Size |
|---|---|---|---|
| A | **First-session redesign** | You are playing a real tune within 90 seconds | S |
| B | **The Orchestra: real sounds and instruments as a system** | Every unlock changes how your music sounds | L |
| C | **Your Film** | You score one film with your own playing, and watch it grow | L |
| D | **The Key Map** | 24 territories to claim, one per key | S |
| E | **Flow: combo and dynamic backing band** | Playing well makes the music itself richer | M |
| F | **Motion: animation and feedback everywhere** | Every reward, unlock and success is felt, not just shown | L |
| G | **Try it: playable theory** | Every "At the keyboard" guide in the theory can be played, and the app tells you if you got it right | M |

Order of build: **A → B → D → C → E**, with **G** after A (it needs only MIDI and the grader, so it can ship any time), and **F** started early (its foundation, §7b, comes with M1) and rolled out screen by screen alongside the others. B before C because the Film plays its layers through the instruments.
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

**Built so far (2026-11-03).** Points 1 to 3 are in. The welcome is now Welcome (name) → Your first notes → Your film
→ Where to start. "Your first notes" plays a four-note, two-bar tune (E, G, A, C over C and F chords, `content/hook.ts`,
a `passage` session in wait mode with the chords as backing) in the play view; the notes are not marked and it adds no
progress. The take is kept in settings as `firstTake` (to move to the `takes` table in C1), and "Your film" says "That
is the opening of your film" with a *Hear it back* button. Keyboard measuring and the timing check are gone from the
welcome: the timing check now opens in the play view the first time tempo mode is chosen (skippable), and a
not-yet-measured keyboard is still offered by the set-up notice. Without a MIDI keyboard the on-screen keys can be
clicked, in any play session. Point 4: "Read first" gates already apply only to missions that name a chapter, and Today now has a **Short reads**
panel (`engine/reads.ts`) offering the unread chapters the next few missions build on, with no gate. Checked in the
running app with a fresh profile and notes sent through "Midi Through": the tune plays through, the take is stored, the
welcome carries on, and choosing Tempo before timing is measured opens the timing check. Clicking the on-screen keys is
untested in the app (this machine always has a MIDI port). The film's title card ("Reel one: Your film begins", the Cue cinematic reused) now plays as the first take is shown. The on-screen keys have
tests (`Keyboard.test.tsx`).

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
- B5b, B6 and B7 (done 2026-11-03): **range cards, the Studio and sound credits.** Instruments of the strings, winds,
  brass, harp and choir show a range bar on the Orchestra page (full range faint, comfortable range bright, one line of
  advice), from the table in the Instrument Ranges chapter (`audio/ranges.ts`, tested against the instrument list).
  The **Studio** panel sells four rooms (dry, studio, hall, cathedral) and three microphone positions (close, stage,
  balcony) for **Studio credit**: two per star on a Cue, never bought, derived from progress so nothing extra is stored
  (`audio/studio.ts`). The engine runs the instruments through a tone filter, then dry and through a generated-reverb
  room (`setStudio` in `audio/engine.ts`). **Sound credits** are one file, `audio/credits.json`; the Orchestra page
  reads it and `pnpm credits` writes `resources/CREDITS.md` from it. Checked in the running app (credit shown, a room
  bought and chosen); the reverb has not been listened to. Still open from B: B3 (no celesta or choir exists in the
  local sample sources, so the stand-ins stay and are labelled as such), B4 (an articulation picker; articulations are
  separate instruments for now), skill-group and quest unlocks beyond what B5a has, expressive modes, and the pack
  manager (B2, not needed while the packs are bundled).
- B4, B5c (done 2026-11-03): **ways of playing and expressive modes.** `audio/articulations.ts` groups the articulation
  instruments (strings, flute, oboe, clarinet, horn, trumpet, tenor sax, vibraphone), and the play view has an
  **Articulation** picker beside the instrument. `ALTERNATES` in `audio/unlocks.ts` gives the ways of playing a second
  way in by skill (for example pizzicato by Silver in rhythm, muted brass by Silver in dynamics, the bass by Gold in
  three triad skills); either rule opens it and the Orchestra page says both. **Expressive modes** (`audio/expressive.ts`):
  passing a Create mission (3.5 for strings, 3.8 for woodwinds, 5.9 for brass) turns the mod wheel into vibrato on that
  group (a shared 5.4 Hz oscillator on the voices' detune, up to 35 cents), shown on the Orchestra cards. Not listened to.
  **B3 is done (2026-11-03):** the celesta is a real Mustel celesta from *A Sampled Celesta* by Neil Bickford (audio CC0,
  the tuned and denoised mix SoundFont, 21 notes rendered with fluidsynth, 0.4 MB), and the choir is *epic-choir* by
  thepok, built from the real singers of VocalSet (CC BY 4.0, the "ah" vowel at mezzo-forte, bass, tenor, alto and
  soprano parts laid across the keyboard, 17 notes, 0.9 MB). Both come through `build-packs.mjs --extra`, are credited in
  `credits.json` (the choir's wording is the one its licence asks for), and their licence files are in
  `resources/licences/`. All 38 notes decode in the running app; they have not been listened to. B2 (the pack manager) is not needed while the packs are bundled.
- Fixed on the way (2026-11-03): six motion classes from phase F (`kl-glow`, `kl-shine`, `kl-loading`, `kl-flicker`,
  `kl-bob`, `kl-claim`) were used in components but had no CSS, so those effects did nothing; they are now defined, and
  Reduced motion turns the looping ones off.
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

**Built (2026-11-03), C1 to C7.** The film is called *The Long Way Home* (`content/film.ts`): one reel for each Act, built
from the passes of that Act's Cue, and a sixth, the **Modulation** reel, that opens when all 24 keys are claimed.
- *Storage (C1).* A `film_take` table keeps, for each reel and slot (`opening`, `pass:N`, `layer:strings`), the **first**
  take for good and the **best** take so far, as notes in beats (not audio), with the raw take for the opening. It is in
  backups, cleared by a reset, and reached through `window.keyline.film`. Clearing a Cue keeps each of its passes
  (`cueTakes`); a wait-mode pass is put on the grid at its target steps with the player's own velocity, and a tempo-mode
  pass keeps its beat. The welcome's first tune is reel 1's `opening`.
- *Playback (C2).* The engine plays several instruments at once (`playSounds`), through the Studio room. A lane is
  heard on the instrument it is written for once that is earned, and on the piano until then, and moves by whole octaves
  into the instrument's comfortable range (the range cards from B).
- *Lanes (C3).* The passes of the Cue, plus four layers the engine writes from the reel's chords and that open with an
  instrument: String pad, Horn swells, Choir and Timpani. `reelLanes` gives each lane a state (played, written for
  you, waiting, locked, with how to unlock it).
- *Add this layer (C4).* "Play it yourself" runs the layer as a wait-mode session with the rest of the reel underneath;
  the take replaces the generated one and the app returns to the film.
- *Then and now (C5).* Reel 1 offers the first take and the best take of the opening, with their scores, and "Play the
  opening again".
- *Export (C6).* A reel as a `.mid` with a track for each lane, and as a `.wav` rendered faster than real time with an
  `OfflineAudioContext` (dry: without the Studio room).
- *Screening (C7).* Every reel with music in turn, each opening on a title card, ending on credits with the player's
  name, the instruments used and the date. Click or Escape stops it.
Checked in the running app: a seeded profile showed the reels and lanes; the WAV rendered (2.8 MB for a 16 s reel);
playing the strings layer stored a take and returned to the film; the opening is stored from the welcome. **Not checked
in the app:** clearing a real Cue to store its passes (a scripted player could not keep time in tempo mode; the mapping
is covered by `engine/film.test.ts`), and listening to the Screening and the WAV.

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

**Built (2026-11-03).** `keyTerritory`, `territoryCount` and `nextKeyToClaim` are in `shared/territory.ts` (not
`rules.ts`, to avoid an import cycle with the achievements; `coreSkills` moved there too and is re-exported) with tests.
The Key Map now draws the five states (fog dims a key, a started key is outlined, a claimed key is filled by mastery,
a fortified key glows, a crowned key gets a flag), the Course page shows "N of 24 keys claimed" and a state badge for
the selected key, Today suggests "Claim <key>" (a key already started first, else the next open key in the fog), and
four achievements were added (Claimed Territory, Cartographer, The Whole Map, Crowned). Checked in the running app with
seeded practice. The fog now fades away, a crowned key's flag pops in, and claiming a key sends a light round the circle. Left for C: the *Modulation* Film reel.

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

## 7b. F: Motion and feedback

**Goal.** The app should feel alive and responsive: playing, earning and unlocking are *felt*. Today almost nothing
moves. A survey of the code (2026-11-02) found no animation library and only CSS transitions on progress bars and
rings (`transition-[width]`, `stroke-dashoffset`), button hovers, toggles, key-map fills and the keyboard's key
highlights (75 ms), plus one global `prefers-reduced-motion` rule that zeroes durations. Rewards (XP, stars, tier-ups,
level, achievements, codex entries, instruments) appear as static text.

### F1. Principles

1. **Motion answers an action or marks a reward.** No decoration for its own sake, and nothing that moves while the
   player is trying to play. Never block input: any sequence can be skipped with a key or a click.
2. **Fast and interruptible.** Micro-feedback 80–200 ms, transitions 200–350 ms, reward moments 600–1500 ms. A new
   event may interrupt the last one.
3. **Paired with sound.** Each reward moment has a small sound (built from the app's own instruments: a chime, a swell,
   a pluck) so the two reinforce each other. A setting turns UI sounds off.
4. **Accessible.** `prefers-reduced-motion` and a Settings switch replace movement with a quick fade or an instant
   state change. Nothing flashes more than three times a second. Colour is never the only signal.
5. **Cheap.** Animate `transform`, `opacity` and canvas only. Hold 60 fps on the play view with audio running (check
   with the Performance panel and a Playwright trace). Particle effects run on one shared canvas and stop when idle.
6. **One language.** Motion tokens in the design system (durations, easings, springs) so every animation feels the same.

### F2. Technical approach

- **Library.** Use the `motion` package (the successor to Framer Motion; small, supports layout and enter/exit animation
  in React) for UI choreography, CSS keyframes for simple loops, and a single small canvas layer (hand-written
  particles, about 150 lines) for confetti, sparks and glow. No Lottie: files add weight and assets to maintain.
  *Decided 2026-11-02: `motion` is approved.*
- **Motion tokens.** `--motion-fast: 120ms`, `--motion-base: 240ms`, `--motion-slow: 480ms`, easings (`out`, `in-out`,
  `spring`) and spring presets, in `styles/app.css` next to the colour tokens, mirrored in a `lib/motion.ts` for the
  library. Add them to the component gallery. *Superseded 2026-11-19 (UI redesign): the durations are now `fast` 80ms,
  `fade` 120ms, `control` 150ms, `enter` 240ms and `fill` 480ms (`duration-*` utilities), recorded in
  `design-system/project/tokens.json`.*
- **A reward queue.** One `useCelebrations` store holds events (`xp`, `level`, `tier`, `star`, `achievement`, `codex`,
  `instrument`, `streak`, `weekly`, `film-layer`). A `<CelebrationLayer />` in the app shell plays them one after
  another in a fixed priority (XP, then stars, tier-ups, level, then the rarer unlocks), merges duplicates ("+3 more")
  and drops to a toast-sized form if the player has moved on. Pages push events instead of animating themselves, so the
  same reward looks the same wherever it is earned.
- **Page and list transitions.** A shared `<Reveal>` and `<Stagger>` for entering lists; route changes use a short fade
  and 8 px rise, never a slide that moves the layout.
- **Sound.** `audio/ui-sounds.ts` plays short cues through the engine on its own bus, with their own volume.
- **Testing.** Playwright screenshots at the end state, plus a recorded video of each reward flow for review, and a
  test that every animated component respects the reduced-motion switch.

### F3. Where animation goes

Priority: **A** = foundation of the feel, build first. **B** = high value, build in the same release. **C** = polish.

**Playing (the heart of the app)**

| Moment | Today | Proposed | Pri |
|---|---|---|---|
| Key pressed on the on-screen keyboard | Colour change, 75 ms | Soft depress (translate 1–2 px) and a short glow in the note's role colour; release eases back | A |
| Correct note hit | Colour change | A pulse ring on the hit note and a rising "tick" on the judgement line; a streak of hits builds a glow along the lane | A |
| Wrong or missed note | Colour change | A short horizontal shake of the note and a dim flash; never harsh, never repeated | A |
| Falling notes (lane) | Moves | Notes ease in at the top, fade in the last 10% of their path; the target row breathes on beat in tempo mode | B |
| Count-in | Numbers | Number scales in and out with the beat, the lane dims then brightens on "go" | B |
| Combo and flow (E) | None | A multiplier that ticks up with a pop; lane edge glows brighter with each tier; layers of the backing fade in one at a time | A |
| Judgement / chord readout | Text swap | Cross-fade with a 4 px rise; the chord name settles into place | C |
| Hint reveals (difficulty hints) | Appear | Fade and slide from the keyboard | C |

**Results and rewards**

| Moment | Today | Proposed | Pri |
|---|---|---|---|
| Stars on a result | Static | Stars fill one by one with a ring burst and rising chimes; a full 3★ adds sparks | A |
| XP gained | `+N XP` text | Number counts up, flies to the XP bar in the header, and the bar fills with a shine sweep | A |
| Level up | A line of text | Full-width banner: the number rolls over, a soft radial light, a rank-title change if the rank changed | A |
| Skill tier-up (Bronze to Platinum) | A list of chips | Medal shape draws in (stroke), flips to its metal colour, and settles with a glint; several at once stack and fan out | A |
| Achievement earned | A card in a list | A card slides in from the side with a metal sheen sweep, then docks to Achievements with a count bump | A |
| Mood Codex entry unlocked | Count on the nav item | The entry card flips from a sealed card to its art; the sidebar item's count pops | B |
| Instrument unlocked | Count on the Orchestra item and a notice | The instrument's seat lights up on the Orchestra page, with a short played note on the instrument itself (it *sounds* when earned) | A |
| Film layer added (C) | n/a | The new lane slides into the reel with a waveform drawing in as it plays | A |
| Weekly challenge complete | Text | A banner with a ring closing and a larger burst | B |
| Cue (boss) cleared | Card | A cinematic: letterbox bars slide in, the title card plays, the stars and the score appear, then the bars slide away | A |
| Act exam passed | Card | A certificate that unrolls, with the Act's seal stamped on it | B |

**Home and progress**

| Moment | Proposed | Pri |
|---|---|---|
| Streak flame | Flame flickers gently, bursts when the day's goal is met, and dims with a small "ember" when at risk | A |
| Daily goal ring | Fills with an easing and a pulse when it closes; a tick animates into each completed daily task | A |
| Daily task completed | The row ticks, strikes through softly, and slides to the bottom; XP chip pops | B |
| Today page entry | Cards rise in with a 40 ms stagger, once per session | C |
| Numbers (XP, minutes, counts) | Count up from the previous value on change, never from zero | B |
| Heatmaps (Progress) | Cells light up in a wave when the page opens; a cell that levelled up since last visit pulses | B |
| Level bar | Fill transition plus a shine; an empty-to-first-fill animation for new players | B |

**Course map and the Key Map (D)**

| Moment | Proposed | Pri |
|---|---|---|
| Mission node state change (locked, current, done) | Lock opens (a hinge and a click), the path to the next node draws itself | A |
| Key territory change (fog, seen, claimed, fortified, crowned) | Fog dissolves, the key fills outward from its centre, a flag rises for Platinum; claiming a key sweeps a light round the circle | A |
| Acts and style paths unlocking | A thread of light travels the path to the new section, which fades up | B |
| Hovering a node | Lifts 2 px with a shadow; the brief preview slides in | C |
| Side quest line progress | Bronze, Silver and Gold pips fill in turn | B |

**The Orchestra (B)**

| Moment | Proposed | Pri |
|---|---|---|
| Opening the page | Seats appear section by section in score order, each with a tiny settle; locked seats are dim silhouettes | B |
| Hear | The card's ring pulses with the sound's envelope; the family icon breathes | B |
| Use (switch instrument) | The "In use" badge slides between cards, and the picker in the play view shows the instrument's name sliding in | C |
| Locked card progress | The bar fills when a skill or level moves, with a pulse at the finish line | C |

**Theory and learning**

| Moment | Proposed | Pri |
|---|---|---|
| Check question answered | The chosen option settles; right answers get a green tick that draws in, wrong ones a soft shake and the explanation unfolds | A |
| Live figures (keyboard, circle, progression) | Notes light in sequence when "Hear it" plays, following the sound | A |
| Chapter progress | A reading bar along the top and a small seal when the chapter is marked read | B |
| Callouts and tables | Expand with a height and fade transition (the chevron already rotates) | C |
| Glossary and term popovers | Scale and fade from the term | C |
| Placement test | Result bars grow in; passed chapters tick one after another | B |

**Practice, review and music**

| Moment | Proposed | Pri |
|---|---|---|
| Practice builder | Chosen options slide into a summary card; "Surprise me" shuffles with a dice-like flutter | C |
| Review rating (Again, Hard, Good, Easy) | The card flips away in the colour of the rating; due count ticks down | B |
| Import a MIDI file | A progress sweep, then the sections split apart like a deck of cards | B |
| Export | A small file icon flies to the corner with a check | C |

**Onboarding and settings**

| Moment | Proposed | Pri |
|---|---|---|
| Welcome and first session (A) | The hook tune's notes light as they sound; the first take ends with a short "your film begins" title | A |
| Keyboard measuring | The measured range highlights on the keyboard; the confirm check draws in | B |
| Calibration | Pulse rings on each click, a needle settling on the measured offset | B |
| Switches, sliders, selects | Existing transitions, with a spring on the toggle knob | C |

**Everywhere**

- Buttons: a 1 px press-in and a ripple of light, loading states as a shimmer, never a spinner on top of a blank screen.
- Toasts and notices: slide in from the top-right, hover pauses them.
- Empty states: a small looping illustration or note animation that invites the first action.
- Focus: an animated focus ring that grows into place (keyboard users only).
- Sounds: every reward in the lists above gets a matching cue.

### F4. Phases

| Phase | Contents | Exit check |
|---|---|---|
| F-A, foundation | Motion tokens, `motion` added, `useCelebrations` and `CelebrationLayer`, UI sound bus, reduced-motion setting, gallery page | A test reward plays, can be skipped, and respects reduced motion |
| F-B, play and results | Key press, hit and miss feedback, stars, XP count and fly, level up, tier-up medal | Play view holds 60 fps; the results screen sequence is under 4 s and skippable |
| F-C, unlocks | Achievement, codex, instrument, Cue cinematic, Key Map and Orchestra reveals | Each unlock type plays from a seeded profile and is captured on video |
| F-D, home and learning | Streak, ring, daily tasks, number counting, heatmaps, check-question feedback, figure playback | Reviewed on video; reduced motion tested |
| F-E, polish | The "C" rows, empty states, focus and button polish | Gallery shows every pattern; no regression in bundle size beyond an agreed budget |

### F4a. Done so far (2026-11-02)

**F-A, the foundation, is built.** `motion` is installed. Motion tokens are in `styles/app.css` and `lib/motion.ts`
(durations, easings, spring). Settings has **Motion** (Full, Reduced, Minimal; the system's reduce setting always wins
over Full) and **Small sounds for rewards** (off by default). `audio/ui-sounds.ts` plays small bell figures on their own
quiet bus (synthesised, so no samples; the plan's idea of using the instruments is still open). The reward queue
(`stores/celebrations.ts`: ordered by kind, no repeats, the card on screen stays put) and `CelebrationLayer` (spring in
and a ring pulse on Full, a fade on Reduced, no movement on Minimal; click or Escape to move on) are in the app shell.
One real reward uses it: an instrument that unlocks while the app is open. The component gallery (dev) has a
**Celebrations** section to fire each kind. Checked in the running app: the cards queue, click advances, Escape clears.
Next is F-B: key, hit and miss feedback on the play view, then the results sequence (stars, XP, level, tier-ups).

**F-B, play and results, is built in part.** Play view: keys depress and pulse green on a hit and shake on a miss,
falling notes pop on a hit and shake on a miss, notes fade in at the top of the lane, the judgement word rises in, and
the count-in number pops on each beat (all CSS keyframes, `kl-*` classes in `styles/app.css`; Reduced motion turns them
into a fade, Minimal into nothing). Results: the stars fill one after another with a ring burst, the XP counts up, the
level number rolls over, and tier-ups and achievements arrive in turn (`components/game/reveal.tsx`), with the small
sounds on the same timeline if the player has them on. Checked in the running app with a played mission. Not yet done
from the F-B rows: XP flying to a bar in the header, the medal drawing in for a tier-up, a combo glow (needs E), and a
hold-to-skip on the results sequence.

**F-C, unlocks, is built in part.** A cleared Cue plays a letterbox cinematic (bars close in, the title holds, the bars
open on the results; click or Escape skips it; the results wait for it on Full motion), checked in the running app
through the gallery. A new Mood Codex entry and a finished weekly challenge now arrive through the reward queue. An
instrument that unlocks is also *played* (with the small sounds on). The Orchestra page's cards rise in one after
another and new or heard ones glow; a lesson that has just opened glows on the Course page; a key on the Key Map lights
up when its mastery rises, and the wedges come in one by one when it first appears. Not yet done from the F-C rows: the
achievement card sliding to the Achievements page, the codex card flip, the path of light between Acts, the hinged lock,
and the exam certificate.

**F-D, home and learning, is built in part.** The streak flame flickers (and burns low when the day is getting on
and the goal is not met), the streak number pops when it changes; progress bars flash a shine when they fill and the
daily ring glows when it closes; stat numbers count from their last value; heatmap cells and the Today sections rise
in a wave; check-question answers pop a tick, shake a wrong choice and unfold the explanation; and "Hear it" on a figure
lights the keys as they sound (one by one for a scale, together for a chord, step by step for a progression). Checked in
the running app (the figure lighting). Not yet done: tasks ticking and sliding down the list, the chapter reading bar,
the placement test bars, and a count-up on the home page's XP and rank numbers beyond the stat tiles.

**F-E, polish, is built, and F is done for this release.** Buttons press in and can show a loading shimmer
(`loading`), focus rings grow into place, the reward card pauses while the pointer is on it, empty pages (Review, My
music) show a quiet moving meter, a chapter has a thin reading bar along the top, the achievement cards, the codex's new
entries and the level number and XP in the level bar animate, a task's tick pops, and a tier-up's new medal pops in.
The results sequence can be skipped with a click or Escape (checked in the running app). Fixed on the way: the Motion
setting had not reached full-window screens such as the play view, because the style attribute was set only inside the
app shell; it is now set from the root (`MotionBridge`), and the Minimal rule also removes animation delays. Left out on
purpose: XP "flying" to a header bar (there is no such bar), the path of light between Acts, the hinged lock and the exam
certificate; they can come later if wanted.

### F5. Risks and decisions

- **Dependency.** `motion` adds about 20–30 KB; approved. Keep imports to what is used so the bundle stays small.
- **Performance.** The play view is the priority: animation there must not delay audio. Everything animated runs off the main audio path and drops frames before it drops notes.
- **Too much.** Reward fatigue is real. The queue merges and caps sequences, and a Settings choice offers *Full*, *Reduced*
  and *Minimal* motion.
- **Sound.** UI sounds add a second audio layer. They sit on their own quiet bus and respect the instrument volume.
- **Testing by eye.** Animation quality needs a human; the plan is video review at each phase, not only tests.

## 7c. G: Try it (playable theory)

**Problem.** The theory has 210 "At the keyboard" callouts (`> [!keys]`), but they are prose: "Play C and E together,
then lower the E to E♭." The player has to read, find the keys, and judge their own result. The app already hears the
keyboard, so it can check.

**Design.**
1. *A button on the callout.* When a MIDI keyboard is connected (or the on-screen keyboard is on), an "At the
   keyboard" callout shows **Try it**. Without a keyboard the callout stays as text, as now.
2. *A dialog with the steps.* Try it opens a dialog with the callout's steps one at a time, each with a short prompt
   ("Play C and E together"), a keyboard that shows what the player presses, and a **Hear it** button that plays the
   target through the current instrument. The dialog does not need a mission, a take, or the lane.
3. *Feedback per step.* Right: the keys and prompt turn green with the existing hit pulse, and the next step comes in.
   Wrong: it says *what* was played and how it differs ("You played C and E♭, a minor third. The major third is one
   half step wider"), shows the target keys on the keyboard, and lets the player retry. After three misses it offers
   to play the answer. There is no penalty, no stars and no fail state; this is exploring, not an exam.
4. *Finish.* Last step done: a short "Done" line, and a link to the related missions. The chapter notes it as tried.
5. *Optional XP.* A small, capped reward for the first time a callout is completed (not for repeats), so it does not
   become a farm. Open question below.

**What can be checked.** Most callouts mix three kinds of step:

| Step kind | Example | Checked how |
|---|---|---|
| Notes or chord | "Play C and E together" | Pitch classes pressed together within a short window (a chord match, any octave unless stated) |
| Sequence | "C up to F, F up to B♭, B♭ up to E♭" | Notes in order, wait mode, pitch exact or by pitch class |
| Scale or pattern | "Play the C minor scale up and down" | Notes in order against a generated target (`engine/theory`), optional start key |
| Listening or singing | "sing the top note", "listen to the smile fade" | **Not checkable.** Shown as a "Listen" step with a Continue button |

From a read of about twenty callouts, chord and interval steps are common, sequences and scales come next, and some
sentences are only listening advice (the exact split is not measured; G1's coverage count will show it). The dialog should mix play steps and Continue steps and not pretend
everything can be graded.

**Authoring (the real work).** Prose cannot be parsed reliably, so each callout needs structured steps next to the
text. Keep the prose as it is and add a block, written by hand or drafted by a script and then reviewed:

````
> [!keys] At the keyboard
> Play C and E together and hold them... (existing text)
>
> ```try
> chord C4 E4 "A major third"
> chord C4 Eb4 "Lower the E: a minor third"
> listen "Sing the top note"
> ```
````

- A small parser in the content build (`scripts/` and `content/theory/`) turns `try` blocks into
  `steps: TryStep[]` on the callout. A test fails the build if a block names a note it cannot parse, and a count
  test reports how many of the 210 callouts have steps, so coverage is visible.
- Step kinds: `chord` (set of notes, order free), `seq` (notes in order), `scale` (key + type, direction),
  `listen` (text only). Prompt text and an optional "why" line are free.
- Start with the 30 or so callouts in chapters 02.08–02.11 (intervals) and the scale and chord chapters, since those
  map cleanly. A drafting pass with a model can propose the steps for the rest; each is reviewed by a person before it
  ships, because a wrong target is worse than no button.

**Engine.** A `TryRunner` reuses `onMidi` (`midi/service.ts`) and the matching helper in `engine/grader/types.ts`
(`matches`); the wait grader's logic for sequences, with no clock. It returns, per step: `ok`, `played` (what the
player pressed), and a diff against the target, which `engine/theory` turns into a sentence (interval name, missing or
extra notes, wrong octave). Where a keyboard is absent, the on-screen keyboard feeds the same runner.

**UI.** `components/theory/TryDialog.tsx` (built on the existing dialog and `Keyboard`, with `KeyState` for target
and pressed keys); a **Try it** button in `Callout.tsx` for `kind="keys"` when the callout has steps. Motion follows F
(hit pulse, shake on a miss, reduced-motion respected). The dialog traps focus, closes with Escape, and works with
the keyboard only (Continue on Enter).

**Also useful, same machinery.** Codex entries have a `play` callout too (`pages/Codex.tsx`); once the runner exists
those can use it with no extra engine work.

**Tasks.**
- G1: `TryStep` model, `try` block parser, tests, coverage count.
- G2: `TryRunner` with chord, sequence and scale checking, plus the "what you played" diff sentences, with tests.
- G3: `TryDialog` and the **Try it** button; on-screen keyboard fallback; motion and sounds.
- G4: Author steps for the intervals and scales chapters (first 30 callouts).
- G5: Author the rest with a drafting pass and human review; track "tried" per callout in the profile.
- G6: Codex entries and Today's optional reads link to Try it.

**Done when.** With a MIDI keyboard connected, the Major 3rd chapter's callout opens a dialog, accepts C+E, and says
"minor third" when E♭ is played; with no keyboard the button is absent. Verified with a fake MIDI input in the
Playwright run.

**Risks.**
- *Octave and voicing ambiguity.* "Play C and E" accepts any octave by default; the step says when it must not.
- *Bad targets.* The authoring review and a test that plays each step's own target through the matcher (it must pass)
  guard against typos.
- *Prompts that trap.* Sustain pedal or held notes from the last step must not count toward the next one; the runner
  clears on step change.
- *Scope creep into exercises.* Keep it light. Anything needing timing or scoring belongs in a mission.

---

## 7d. H: Generated films (2026-11-03)

**Goal.** More than one film, including films made on the spot in a genre the player picks, that sound composed and not
random. The rule that makes this possible: **the generator never invents music freely**. It recombines human-written
ingredients under rules, and a quality gate rejects what breaks them.

**Built for Fantasy.**
- *Films as data.* A film is a title and a set of choices (genre, mood, key, number of reels, seed), stored in
  `film_project`; its reels are composed from them each time, so the same choices always give the same film. Takes for a
  generated film are kept under `<filmId>:<reel>`, apart from every other film's. Films survive a progress reset (they are
  the player's own), and deleting one deletes its takes.
- *The style card* (`engine/compose/fantasy.ts`), written by hand: three moods (Wonder, Adventure, Dark), the shape of the
  film (an arc of Intro, Journey, Wonder, Peril and Triumph reels for three, four or five reels), the scale of each kind of
  reel (major, Lydian, Dorian, minor), four-bar chord loops with modal colour (bVII, II) and the cadences that end a
  section, bar rhythms, theme outlines, an instrument palette for each kind of reel, and banks of titles and scenes.
- *One theme for the whole film.* A `Motif` (outline, rhythm, answer and where it starts) is fixed by the film's seed, and
  every reel writes the tune from it over its own chords and scale, so the audience hears the same tune in the wonder reel
  and, darker, in the peril reel.
- *How the tune is written* (`engine/compose/melody.ts`): a shaped outline over two bars, answered, then a long note to land
  on; strong beats are moved to the nearest chord tone; no wide leaps; no note four times in a row; a development section
  carries the motif up the scale; a return restates it. Each new section starts within a sixth of where the last ended.
- *The arrangement* (`engine/compose/compose.ts`): voice-led string or choir pad, a root-and-fifth or pulsing bass, harp
  arpeggios, celesta sparkle, horns, driving spiccato strings, brass and timpani, added as the reel gets fuller, through
  the earned-or-not orchestra of the Orchestra page. Where the tune and bass would run in parallel fifths the bass goes to
  first inversion.
- *The quality gate.* A reel is checked (at least 85% chord tones on strong beats, no leap over an octave inside a key, the
  tune inside its instrument's range and ending on the home chord, no parallel fifths with the bass) and, if it fails,
  composed again from the next sub-seed, up to 24 times. Tests compose 120 films of five reels (3 moods × 40 seeds) and
  require every reel to pass, and that on average fewer than 2.5 reseeds are needed (it is about one).
- *The page.* A film switcher, a **New film** panel (genre, mood, key, reels, a title or one made for you, "Surprise me"),
  **Another film like this**, **Delete this film**, the same reel and lane display, MIDI and WAV export and the
  Screening. **Play the theme** runs the composed tune as a wait-mode session with the harmony under it, and the take
  replaces the composed theme. Generated films are heard with the whole orchestra, including instruments not yet earned.
- *Also added:* range cards for the celesta and glockenspiel; `fitToInstrument` now also keeps a part inside the
  instrument's full range.

**Not done, and not checked.** Nobody has *listened* to these films: the rules make them structurally sound (harmony,
voice-leading, form, a returning theme), not necessarily beautiful, and the style card's taste needs a player's ear.
Only 4/4 and only Fantasy so far. While you play the theme yourself the backing sounds on your own instrument at a
fixed level, not the film's instruments. There is no way yet to play lanes other than the theme, to edit the chords,
or to ask Claude to choose structure. More genres need more style cards.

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
| M1b | F-A, F-B | Reward queue and play-feedback animation in; reduced motion respected |
| M2b | F-C | Every unlock type animates (instruments, codex, achievements, Key Map) |
| M4b | F-D, F-E | Home, learning and polish animations in; video review passes |
| M3b | G1–G4 | The intervals and scales callouts are playable with a MIDI keyboard; coverage count reported |
| M6 | H | Generated Fantasy films pass the gate, and the player has listened to them |
| M5 | Welcome-back, mutation drills | Retention review (see §10) |

Each milestone ends with the usual checks (`pnpm lint`, `typecheck`, `test`, `build`) and a Playwright run of the new
flow with screenshots.

## 10. How we will know it works

Before building, find two or three beginners who have not seen the app and watch their first session. After M1 and M3,
repeat. Track locally (no network), with an opt-in export: time to first played take, sessions in the first week, days
until the third session, and the point where players stop. If the numbers do not move, change the design, not the
count of features.

## 11. Open questions for the product owner

0. Motion (§7b): ~~is a small animation dependency acceptable?~~ **Yes, the `motion` package is approved**
   (product owner, 2026-11-02). UI sounds are **off by default** (product owner, 2026-11-02), with a switch in Settings.

1. Is the app **commercial**? That decides whether Creative Commons Sampling Plus or share-alike sources are usable,
   and whether attribution pages are enough.
2. Where do instrument packs **download from** (a static host you control), and is an offline "full" build wanted?
3. Should **audio export** of the Film (not just `.mid`) be in scope for v0.2?
4. Appetite for a **paid premium library** as a final unlock, if licensable?
5. Should completing a **Try it** give XP (capped, first time only), or stay reward-free?
6. For Try it: octave-free matching by default, or should the dialog ask for the exact octave when it shows the keyboard?
