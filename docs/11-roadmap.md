# Keyline: roadmap

Status: plan, 2026-11-19. One place for everything agreed so far and the order to build it in. Three tracks:

- **U, UI quality:** make the whole app look and behave professionally, and keep it that way (section 2).
- **A, the Assistant:** a Scaler-style writing desk inside Keyline, with MIDI out to a DAW, and the music-engine work that
  makes its output genuinely varied (section 3; the full scope is `10-assistant-scope.md`).
- **R, retention and the learning curve:** an app that reveals itself over time, a gentler climb, and reasons to come back
  every day (section 4).

> **2026-11-22: track U is finished** (see `12-ui-audit.md`, section Status). It was on hold from 2026-11-20.

## 1. Order

The Assistant comes first, as decided. Two things go before or beside it, because the Assistant is a large new screen
and should be built on the improved UI, and because its engine work needs no UI at all:

| Stage | UI quality | Assistant | Retention and curve |
|---|---|---|---|
| **1** | U0 benchmark (done), U1 audit, U2 decisions | A0 harmony engine v2 (engine only, runs alongside) | |
| **2** | U3 redesign of existing screens | A1 the Assistant page, chords and DAW drag-out, built on the new UI | |
| **3** | U4 the bar holds for all new work | A2 melody and lanes, A3 whole pieces; A4 plugin in parallel | |
| **4** | | A5 play it, A6 depth and unlocking | |
| **5** | | | R1 to R4 |

Why this order:
- **U before A1.** The audit fixes the shared tokens and components once; the Assistant then starts from them instead of
  adding another screen to redo.
- **A0 beside U.** Harmony v2 is pure engine work, judged by listening, and touches no screen.
- **Navigation changes wait for R1.** The redesign (U3) changes how screens look and behave, not what the sidebar holds.
  The progressive reveal (R1) changes the structure once, so it is not done twice.

## 2. Track U: UI quality

**The problem.** Most of the interface was generated, and it shows in places: a card around almost everything, an
uppercase label above most blocks (56 of them), 82 "A · B" metadata strings, 91 monospace labels and 381 hard-coded
pixel sizes. Several of these are rules in Keyline's own design system, which is why they need a decision, not a sweep.

**The sources, judged** (all read in full on 2026-11-19):

| Source | Use for | Leave out |
|---|---|---|
| Anthropic `frontend-design` | Direction: the calibration list of generated-design traits, typographic tells, one bold thing per screen, motion restraint, writing in design | Nothing; it is short and general |
| Vercel `web-design-guidelines` (Web Interface Guidelines) | Line-by-line mechanics: accessibility, focus, forms, motion, typography, content handling | Web-only rules (hydration, safe areas, touch, URL state); its Title Case rule (Keyline uses sentence case). It fetches rules live, so Keyline keeps a pinned copy |
| Vercel `react-best-practices`, `composition-patterns` | Re-render and rendering rules (the play view runs at 60 fps), component API shape | Server and Next.js rules |
| taste-skill (Leonxlnx) and its redesign audit | The redesign route (audit before touching, keep the stack, before and after proof) and its anti-slop checklist | The current version (2.5) is a builder for marketing websites (heroes, photographs, one section per screen) and installs a Stop hook that runs its own checker; its v1 bans serif type in apps, which contradicts Keyline's brand |

**What exists now (U0, done).**
- `.claude/skills/keyline-ui/`: Keyline's own skill, the benchmark. It sets the order of authority (accessibility, then
  Keyline's design system and writing style, then taste, then mechanics, then checklists), the process (before, plan,
  build, after, gate) and the definition of done, with references: `tells.md` (every tell judged Fix, Open, Keep or not
  relevant for Keyline), `mechanics.md`, `react.md`, `redesign.md`, `decisions.md` (decided and open design questions)
  and `NOTICE.md` (sources and licences).
- `CLAUDE.md` at the root: any UI work loads the skill first and respects the frozen open decisions.
- `.claude/workflows/ui-audit.js` and `ui-redesign.js`: the two workflows below.

**U1, the audit workflow** (`ui-audit`, about 9 agents; changes no app code):
1. *Capture:* writes `app/e2e/shots.mjs` and screenshots every screen in a fresh and a progressed profile at 1440 and 1100
   wide, plus the play view mid-exercise, results, a dialog and popovers. In parallel, builds `pnpm ui:check`, a mechanical
   check of the Fix rules with a baseline that may only go down.
2. *Audit:* five screen-group auditors (Today and Course; Play and first run; Theory; Library; You) and one for the shared
   system, each looking at the screenshots and the code, judged only against the skill.
3. *Synthesis:* merges, challenges each finding against its code and screenshot, drops taste without evidence, and
   writes `docs/12-ui-audit.md` with recommendations for every open decision.

**U2, your decisions.** The open items in `decisions.md` (eyebrows, middle dots, monospace scope, panels, pixel values)
are yours to call, with the audit's evidence. They are recorded in `decisions.md`.

**U3, the redesign workflow** (`ui-redesign`, about 10 to 15 agents):
1. *System:* tokens, `app.css` and shared components first, including your decisions, so every screen changes together.
2. *Screens:* five fixers in parallel, each limited to its own page files; shared changes are requested, then made once.
3. *Verify:* build, after screenshots, the layout and focus sweeps, `ui:check`, lint, typecheck, tests.
4. *Review:* two reviewers who did not make the changes, one per screen against the definition of done, one across
   screens for consistency and regressions.
5. *Refix:* only the groups that failed.
6. *Benchmark:* the best before and after pairs go into `docs/img/ui/` and the skill as reference screens; counts and
   decisions are updated; `ui:check` joins the normal checks.

**U4, keeping the bar.** Every UI change loads the skill (through `CLAUDE.md`), shows before and after, and passes
`ui:check`, whose baseline only goes down. Re-run `ui-audit` after any large UI feature (for example after A1 and A3).

## 3. Track A: the Assistant

Full scope, research and sources: `10-assistant-scope.md`. In short:

| Phase | Delivers |
|---|---|
| A0 | Harmony v2: about 40 named film-harmony devices along a journey per section, harmonic rhythm as a choice, a voicing engine, the library format and the first ~150 curated progressions, similarity and surprise measures |
| A1 | The Assistant page: brief, sections, chord lane, swaps, voicings, verbs, Browse, audition, undo, snapshots, drag-out and multi-track `.mid` |
| A2 | Melody v2 (two themes, phrase forms, planned expression) and the counter-melody, bass, motion and embellishment lanes; lock and regenerate in both directions; alternatives strips |
| A3 | Whole pieces: section profiles with contrast and return rules, transitions, key moves, metre, the arranger across the new lanes |
| A4 | Keyline Out virtual MIDI port, and the Keyline Bridge plugin (VST3 and CLAP, then AU) synced to the DAW, one instance per lane |
| A5 | One-finger chords, scale lock, play-it-in with chord recognition, harmonise your melody, Practise this |
| A6 | Library to ~500 progressions and ~150 motions, a taste profile from what you keep, the unlock rules |

Its UI is built under the `keyline-ui` skill from day one, and `ui-audit` runs after A1 and after A3.

## 4. Track R: retention and the learning curve

From the product review of 2026-11-19. The diagnosis: Keyline does not need more systems. It shows too much on day one,
has cliffs in its content, has no place to just play, and is not useful once the course ends (the Assistant answers the
last one).

### R1. The app reveals itself

- **The sidebar grows with the player.** Day one: Today, Course and Settings, and Theory showing only the next chapter.
  Each surface appears the first time it has something to show, with a small celebration: Review when the first skill
  falls due; Practice at the first bronze skill; Your Film after Cue I; Orchestra at the first instrument; Mood Codex at
  the first colour concept; Skill Tree and Key map at about eight skills or a second key; Wardrobe at the first look; My
  music after Act II; Deep Theory after the Crash Course; the Assistant in stages (chords after Act II, everything after
  Act V). Engine lab leaves the player's sidebar.
- **Inside screens too.** Today shows one Continue button, the streak and at most two cards until about level 5; the play
  view shows tempo, metronome, hint and octave controls when a mission first needs them; Roman numerals and chord symbols
  appear only after the mission that teaches them.
- **The look grows up with the Acts:** a plain rehearsal room in Act I, stage lights by Act III, the full scoring stage by
  Act V (skin tokens already make this cheap).
- **Escape hatch:** placement and Act exams reveal everything up to the proven level; "Show everything" in Settings.
- **Merges:** Progress, Achievements, Skill Tree and Key map are four views of one thing; one Progress page with the Skill
  Tree as its main view.

### R2. A gentler climb

- **A tempo thread.** Acts II and IV have one tempo item each (of 45 and 54); Act V has eight at 72 to 84 BPM and ends in a
  tempo Cue. Every mission gets an optional "Encore at tempo" from about 50 BPM, and tempo items use a speed trainer that
  starts at 60% and steps up after clean runs.
- **Read by doing.** A mission blocked by a chapter gets the two or three facts it needs as a one-minute read inside it,
  with the chapter's check questions as its first steps; the full chapter becomes optional.
- **Cues by stars.** Passes 1 and 2 earn one star and open the next Act; the later passes earn the second and third.
- **One new thing per step, checked.** Each exercise item is tagged with what it introduces (root, quality, hand, tempo,
  mode, black keys, passes); a content test fails when an item introduces more than one.
- **Adaptive steps.** Two failures on a step insert an easier version, then climb back; acing a step offers a skip.
- **Act openers** that rehearse the previous Act's skills in the new context; an **ear ladder** in Act III starting at two
  notes with the first given.

### R3. A reason to come back

- **One "Start today's session" button** that replaces the five competing to-do systems (daily tasks, weekly challenge,
  Next Up, weak spots, Review) with one generated 15 to 25 minute playlist: warm-up from due reviews, the new mission, an
  apply step and a payoff.
- **Every session ends with something you made:** today's takes stitched into a short sketch on the orchestra, kept in a
  Sketchbook timeline.
- **Jam Room:** play over a band built by the music engine, in your key and mood, never graded, with Flow (the band adds
  layers as you play clean).
- **Fix-it drills** aimed at the exact transitions you miss, from the attempt history.
- **Ghosts and personal bests** per skill; an automatic **then-and-now** every two weeks; a short **weekly letter** in
  the teacher's voice from your real numbers.

### R4. Later

Commissions (weekly cue briefs written by the engine, from Act III), sharing a film as a video or WAV with a title card,
idea capture (a background recorder with "Keep that" saving the last minute as MIDI). Parked: Daily Run and Heat
modifiers, which would compete with the Jam Room and the one-button session.

**How we will know:** local, opt-in numbers: time to first chord, return on day 1 and day 7, sessions per week, share of
sessions started from the one button, time in the Jam Room, and where in the Acts players stop or retry most.

## 5. Decisions waiting on you

1. **Your DAW and operating system** (first plugin target) and the **plugin toolkit** (JUCE or iPlug2). (`10` §13)
2. **Assistant unlocking:** staged as in R1, or one unlock at the end of the course.
3. **Library names:** descriptive only, or tags naming films and composers.
4. **UI open decisions** after the audit: eyebrows, middle dots, monospace scope, panels, pixel values.
5. **Running the workflows:** `ui-audit` now (about 9 agents), then `ui-redesign` after the decisions (about 10 to 15).
