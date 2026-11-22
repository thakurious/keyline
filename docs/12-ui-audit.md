# Keyline: UI audit

Status: audit and redesign plan, 2026-11-19. Nothing here has been fixed yet. This is stage U1 of the roadmap
(`11-roadmap.md`, section 2); the redesign workflow (`ui-redesign`, stage U3) works from it.

**Benchmark.** The `keyline-ui` skill (`.claude/skills/keyline-ui/`) and its references, in its order of authority: the
player's needs and accessibility, then Keyline's own decisions (`design-system/project/README.md`, `06-writing-style.md`,
`references/decisions.md`), then taste (`tells.md`), then mechanics (`mechanics.md`, `react.md`).

**Method.** Every screen was captured with `app/e2e/shots.mjs` in a fresh profile (onboarded, no progress) and a
progressed one (a few Acts in, a film, due reviews), at 1440×900 and 1100×720, plus the play view mid-exercise, results,
the New film dialog, the Next up panel and a term pop-up. Five auditors took a screen group each and a sixth took the
shared design layer; together they reported 153 findings. This synthesis merged findings with one cause into one,
opened the file and line behind each, looked at the screenshots, and dropped what did not hold up.

**Screenshots** are under `app/e2e/out/ui/before/` (git-ignored; run `pnpm build && node e2e/shots.mjs` from `app/` to
recreate them). Paths below are relative to that folder, for example `fresh-1100/course.png`.

**Severity.** **P1** hurts a player: they cannot find the next step, cannot read it, cannot operate it, or lose
something. **P2** is clear friction or a strong tell. **P3** is polish.

**In numbers.** 110 findings kept: 7 P1, 72 P2, 31 P3; 50 at system level (tokens, `app.css`, shared components), 60
local to a screen. 38 were merged into others, and 5 were dropped (see the end of this document). `pnpm ui:check`
counts on the day: 474 arbitrary pixel classes, 97 eyebrows, 67 uppercase, 69 middle-dot strings, 87 `font-mono`, 12
raw hex values, 6 arbitrary z-index values.

## 1. What works and must survive

The redesign changes how things look and behave around these, never these themselves.

**The instrument.**
- The play view answers "what do I play now, and did I get it?" at a glance: the prompt, the lit note on the brass hit
  line, the lit key and the judgement word all point at one place (`fresh-1440/play--mid-exercise.png`). Lane and
  keyboard share one key layout; C columns have a rule; black-key columns are shaded.
- Judgement always gives a word as well as a colour ("Good", "Wrong note", "Too soft"), in italic Bodoni.
- Session safety: leaving asks first with "Keep playing" as the default; with no keyboard the player is offered the
  on-screen keys; the timing check waits until Tempo mode is first used and can be skipped.
- The exercise done card (stars, a one-line verdict, the measured line, Again or Next, Enter to move on) and the footer
  step strip.
- Results: "How it went" names the slip ("Most of the slips came on B♭"), gives a drill and says what earns the next
  star (`fresh-1440/play-results--after-session.png`). The results reveal is the one orchestrated moment: skippable,
  with sound, and it respects Full, Reduced and Minimal motion. "Keep this take" (save as MIDI) fits the producer.

**The teacher's voice.** Today's budget copy ("About 30 minutes of new material left today"), Review's two-sentence
explanation of spaced repetition ("Nothing is lost by getting one wrong"), Progress ("Dark squares aren't failures"),
the placement test ("Please don't guess... It costs you nothing"), the chapter "builds on" line, the Settings errors
("No keyboard found. Plug it in and it will appear here straight away."), and My music's import errors with their next
step. Every locked Course row says what it needs ("Read Crash Course chapter 1 first").

**Structure that is right.**
- Today's hero card owns the next mission: a Bodoni title, the first paragraph, a live keyboard preview and one clear
  action; the session ring with Review, Learn, Daily tasks is an honest daily plan.
- Course at 1440: an Act rail, then the Act and an ordered mission list. "Test out of Act N", "Read it / I already know
  this" and "Prove it" respect a player who knows the material.
- The mission brief reads like a lesson plan (breadcrumb, a balanced h1, 68-character intro, numbered "What you'll
  play"). The CueCard (passes with instrument and articulation, "Score this cue") is specific to Keyline.
- Practice's "Your drill" card describes the drill in prose, previews the real first steps from the same seed and sits
  next to its one brass action; invalid settings replace the description with the reason.
- Calibrate: two presses, live Lowest and Highest readouts, middle C named by DAW ("C3 · Ableton, Logic, Cubase").
- Welcome: one brass action per step, skipping explained, the first four notes become the opening of the player's film.
- Chapters: breadcrumb, "Where we're going", h2 sections with an outline, live figures that can be heard and played,
  check questions with explanations, a pager and a reading bar. Chord-tone colours with degree labels are one visual
  language in figures, the glossary and the term pop-up. The glossary explains any chord symbol typed into it.
- The Map of ideas: every node is keyboard-operable with a real label; chapters deep-link with `?focus=`.
- The Mood Codex pairs a Bodoni italic feeling with a coloured mini keyboard and a formula; locked entries say exactly
  how to open them. Your Film reads as a film at a glance (reel cards, the italic scene line, lanes with a mini piano
  roll); the New film dialog has exactly one brass action; the Screening is a real musical moment.
- My music: two entry points and one brass action; the progression field parses as you type with Roman numerals;
  removing a piece asks first ("Remove it from your library?" / "Keep it"). That is the model for every destructive
  action.
- Skill Tree: the constellation idea, the List view as a keyboard and screen-reader route, motion that honours the
  setting. Wardrobe: the live stage preview and "Looks are earned by playing; there is nothing to buy."
- Settings: the section nav, producer vocabulary (middle C by DAW, ms either side of the timing window), and both
  destructive actions confirm inline and suggest a backup first.

**The system underneath.** The stage palette is applied with discipline (default Tailwind colours removed). Motion has a
real three-level model (`lib/motion.ts`, `MotionBridge`, the `data-motion` overrides in `app.css`). Feedback motion
(`kl-hit`, `kl-miss`, `kl-pop`) answers the player. The global 2px sky focus ring covers native controls, and an
unlayered `input:focus-visible` rule keeps text fields visible even where a class says `outline-none`. `Button` has
variants, sizes, a loading state and a press state. `CelebrationLayer` announces rewards in one place. The sidebar is a
calm frame. Weights 500 and 600 carry hierarchy (no bold). Music typography is right in the data (♯, ♭, vii°).
`pnpm ui:check` exists with a baseline that may only go down.

## 2. Decisions

### Already decided (2026-11-19)

`references/decisions.md` has no open items: items 1 to 7 were decided today by the design lead, delegated by the
product owner. The audits were briefed while they were open, so several audit recommendations were softer than the
decisions; where they disagree, **the decision wins** and this plan follows it. For the record, the evidence:

1. **Eyebrows retired.** For: Today alone has 9 uppercase eyebrows plus "Up next" and "Next up" badges
   (`fresh-1440/today.png`); many repeat their heading ("Worth another look" over "Your weak spots", "Due now" over
   "Nothing is due", "Check" under "Check your understanding"); `Badge` uppercases names and dates ("C MAJOR", "19 NOV");
   the same uppercase string is typed in eight places. Against: the auditors found a few useful ones (the date on Today,
   "Act 1" above the Act title, stat labels, form field labels). Under the decision those stay as information, in
   sentence case: "Act 1" becomes part of a heading or a muted line, stat and field labels become sentence-case labels.
2. **Middle dots only for short metadata about one object.** For: "+400 XP · opens the next Act", "no streak yet · best
   5", "C3 · Ableton, Logic, Cubase", "Grand piano · Keys", "Relaxed · ±120 ms" all join a fact to an explanation.
   Against: "1.1 · Act 1 · The Sketchbook" and "92% · 1 wrong" read well and stay.
3. **Mono in the play surface and number tables only.** For: "Next: Orchestrator" in mono wraps mid-figure
   (`progressed-1440/today.png`); "0 of 10 complete", "later today", "notes a step apart" are words in mono; Plex Mono has
   no ♯ or ♭ glyph. Against: rail fractions ("3/11") and mission ids in a column align well in mono; under the decision
   they use Hanken with tabular figures, which aligns just as well.
4. **A box means one object.** For: Today shows 10 bordered boxes, including one-line panels ("Key map", "Short reads");
   the Course rail is 21 identical cards; Deep part I is 23 identical cards (`fresh-1440/theory-deep-I.png`); the results
   page stacks nine boxes. Against: Settings sections and the lit hero cards help. Under the decision Settings becomes
   sections on the stage with divided rows, and each screen keeps at most one emphasised card.
5. **Pixel values become tokens.** For: 474 arbitrary pixel classes, of which about 200 are type sizes the scale lacks
   (12px ×42, 15px family ×47, 17/28 ×16, 40/46 page titles). Against: canvases, key geometry and the Map of ideas are
   physical; they stay, with a comment.
6. **One brass action per view** and 7. **motion with a reason**: these were always the system's rules; the audit found
   at least ten screens that break the first and four kinds of decorative motion (section 3).

### Decisions still needed

The audit raised five questions that `decisions.md` does not answer. Each has a recommended answer; numbered to follow
on from `decisions.md`.

**8. Does the sidebar wordmark count towards "Bodoni at most twice per screen"?**
Recommended: **no.** The wordmark is the brand mark (the README pairs it with `Mark`), part of the frame, not the score's
voice. The budget per screen is then the page title plus one musical moment (a mood, a judgement, a Cue scene, the level
numeral). For: without this, every screen has only one Bodoni use left after the wordmark, and the page title takes it.
Against: a literal reading of the rule; the wordmark is on screen, in Bodoni, all the time.

**9. Does the Engine lab leave the player's sidebar now, or at R1?**
Recommended: **now**, by moving `/lab` into the `import.meta.env.DEV` Developer group and renaming the two developer pages
apart ("Film listening lab", "Exercise lab"). For: "engine" in front of a player breaks `06-writing-style.md` (authority
level 2), the page asks players to rate seeds and copy JSON, R1 already decided it leaves, and DEV builds show two items
both called "Engine lab". Against: the roadmap says navigation changes wait for R1 so the structure changes once; but
removing one developer page is not a restructure. If the answer is "at R1", the redesign renames the label and h1 only.

**10. Capitals for names: page names, titles of works, chapter and achievement names.**
Recommended: page names follow the "Key map" pattern in sentence case ("Skill tree", "Your film", "Mood codex"), keeping
the two course names as proper names (Crash Course, Deep Theory). Titles of works keep their own capitals: Cue and reel
titles ("Title Card", "The Long Road Home") and the player's film titles. Everything else is sentence case: Deep Theory
chapter and part titles (103 of 205 are Title Case today, from the source vault; normalise at build time with a
proper-noun allow-list), achievement names ("Every scale in the book"), "the screening", "All of theory". For: sentence
case everywhere is decided; titles of works are names, like a film's. Against: two rules are harder to police than one;
the alternative is sentence case for Cue titles too ("Title card").

**11. Which colour means "selected"?**
Recommended: **neutral.** Selected and current use one treatment, a `stage-300` surface with an `ink` or `line-control`
border plus `aria-pressed` or `aria-current`, defined once in the shared `ChoiceCard`/`Chip` and in `Panel`. Sky stays for
guidance (the next note, "Up next", the suggested skill); brass is never used for selection. Today the same state is
sky on Orchestra and the Studio, brass on Codex, Film reels and the New film options, and cream fill on Codex mood pills.
For: frees brass for the one action and keeps sky meaning "go here". Against: the brass border on the worn Wardrobe look
is a pleasant cue; it would become the neutral border plus the "Worn" label. Changes the README's colour section.

**12. Type for chord symbols and Roman numerals outside the play surface.**
Recommended: in prose, tables, the Codex and lists, chord symbols and numerals are Hanken with tabular figures; a chord
symbol that is a `TheoryTerm` is marked as a link would be (sky with a dotted underline), not brass mono. Bodoni chord
names only as a display moment (the glossary detail heading, the play view's `ChordReadout`). Mono only on the play
surface and in result tables. For: decision 3 already moves numerals in text to Hanken; the README lists "chord names"
under Bodoni and "Roman numerals" under Plex Mono, and the screens follow neither consistently (`fresh-1440/theory-cc-9.png`:
numerals plain sans in the table, brass mono in the next paragraph). Against: brass mono makes chords stand out in a
paragraph; sky with an underline does the same job with the colour that means guidance.

## 3. System fixes

In the order of `references/redesign.md`. Each is fixed once at its source; the screens follow. Codes (S1 …) are
referred to from section 4.

### 3.1 Tokens and global styles

**S1. The type scale lacks the sizes pages use** (P2). `styles/app.css:91-122`; `pages/PageHeader.tsx:13`
(`text-[40px]/[46px]`), `components/ui/Dialog.tsx:40`, `Button.tsx:16-18`, `StatTile.tsx:22,25`, `Progress.tsx:45,131,133`.
255 `text-[..px]` classes against 262 token uses. Recurring: 12px ×42, 15px with five line heights ×47, 17/28 ×16,
40/46 ×6 (PageHeader serves 19 pages), 26/32 ×4; meanwhile `display-xl` is unused and `display-sm` duplicates
`display-italic`. Headings on one screen family use 48/54, 44/50, 42/48, 40/46, 34/40 and 32/36 for the same roles.
*Fix:* add `caption` 12/16, `body-lg` 15/22, `display-page` 40/46 (or retune `display-lg`), a 26/32 step; record them in
`design-system/project/tokens.json` and `tokens.css`; sweep the shared components first (Button, Badge, StatTile,
Progress, Dialog, PageHeader, DeviceChip), which removes about 200 of the 255. Reading text uses the existing `prose`
token (see S46), not a new 17/28.

**S2. Seven page widths, a page frame pasted 20 times, four ways back** (P2). `mx-auto flex max-w-[1240px] … px-10` in
about 20 page roots; others use 960, 1000, 1080, 1120, 1180, 1200, 1360; `Review.tsx:49` and `MissionBrief.tsx:70` omit
`mx-auto`. Theory alone uses a breadcrumb (chapters, glossary), a ghost button under the intro (Deep parts), "‹ Leave"
beside the title (placement) and a header button (the map), with left edges at 272, 282, 286 and 396px
(`fresh-1440/theory.png`, `theory-cc-1.png`, `theory-glossary.png`, `theory-deep-I.png`). *Fix:* container tokens (page
1240, wide 1360, reading 720) and a `Page` component (width, one section gap, a breadcrumb slot in `PageHeader`); move
every page root onto it.

**S3. Two-column pages wrap at 1100 and push the screen's job below the fold** (P1). `pages/Course.tsx:193-194, 234`
(rail `flex-[1_1_260px]`, content `flex-[999_1_520px]`), `pages/Practice.tsx:200-203` (`flex-[999_1_460px]`),
`pages/theory/Theory.tsx:88-136`. At 1100 the main column is about 790px, less than the two bases plus the gap, so the
content wraps under the side column. Course: the Act card starts at about y=2030 of 3149, after 21 rail cards; in a
720px window the player sees no mission and no action (`fresh-1100/course.png`, `progressed-1100/course.png`). Practice:
"Start drill" lands at about y=1412 (`fresh-1100/practice.png`). Theory: the placement offer sits after chapter 12,
about 2,000px down (`fresh-1100/theory.png`). Today at 1100 leaves orphaned half-rows for the same reason
(`fresh-1100/today.png`). *Fix:* a two-column layout in the `Page` component built on grid (`240px minmax(0,1fr)`),
which stays two columns down to 1100; below that the side column collapses to a compact select or list above the main
content. In every layout the selected Act and its next mission, the drill's Start and the first Theory step are in the
first viewport.

**S4. Radii do not follow their roles** (P2). `Dialog.tsx:35` is `rounded-md`; 19 ordinary cards are `rounded-lg`
(`Today.tsx:178`, `Practice.tsx:492`, `Course.tsx:217,235,309`, `Codex.tsx:222,250`, `reading.tsx:199`, `Question.tsx:87`…);
six `rounded-[4px]` and 13 bare `rounded` fall between `radius-xs` and `radius-sm`; `--radius-pill` is missing from
`@theme`. *Fix:* dialogs and Cue cards `lg`, panels and the play surface `md`, controls `sm`, keys and cells `xs`,
badges and tracks `pill`; snap the strays.

**S5. Elevation and control rings are hard-coded shadows** (P2). `Dialog.tsx:35` (`shadow-2xl`),
`CelebrationLayer.tsx:90` (a hand copy of `shadow-raised`), `TheoryGraph.tsx:90` (`shadow-lg`); the inset 1.5px
`line-control` ring is typed 11 times (`LessonNode.tsx:23-25`, `rewards.tsx:62,202`, `Today.tsx:281,430`,
`MissionBrief.tsx:203`, `QuestCard.tsx:109`, `CueCard.tsx:88`, `reading.tsx:153`). *Fix:* `shadow-raised` for every
dialog and popover; add `--shadow-ring-control` and `--shadow-ring-brass`.

**S6. The lit hero surface is copied six times with drifting values** (P2). `Today.tsx:178`, `Practice.tsx:492`,
`Course.tsx:217,235`, `Codex.tsx:250`, `CueCard.tsx:48`, `PlayResults.tsx:177`: a radial gradient at 8, 10, 16 or 18%
brass, sky or `note-seventh`. It is the one surface that marks "the thing to do here", and it has spread to secondary
blocks (two on Course). *Fix:* a `--surface-lit` token and `Panel tone="lit"`, one per screen (decision 4).

**S7. The design-system tokens and the app's tokens have drifted** (P2). `ink-faint` is `#757b8c` in
`design-system/project/tokens.css:13` and `#7c8293` in `app.css:37` (the app's is the corrected one, from the 2026-11-03
contrast pass); glows are `--glow-brass` in one and `--shadow-glow-brass` in the other; motion durations exist only in
the app (120/240/480ms) while the README specifies 80, 150 and 400 to 500ms; Button hard-codes `duration-150`, Progress
`duration-500`. *Fix:* make `tokens.json` the source for both files, add motion durations (`fast` 80, `control` 150,
`fill` 480) as utilities, and a test that compares the two colour sets.

**S8. ♯ and ♭ fall back to a system font in Hanken and Plex Mono** (P2). `app.css:1-7`; the `@fontsource` subsets for
Hanken Grotesk and IBM Plex Mono do not cover U+266D-266F (checked in `node_modules`), Bodoni Moda does. Key labels, key
chips and heatmap rows render the accidental in a fallback face at a different weight (`fresh-1440/play--mid-exercise.png`,
`fresh-1440/practice.png`, Today's preview keyboard "C♯2" in `progressed-1440/today.png`). *Fix:* an `@font-face`
"Keyline accidentals" with `unicode-range: U+266D-266F` pointing at a bundled glyph source, first in `--font-sans` and
`--font-mono`; check optical alignment on the keys afterwards.

**S9. One Escape closes a dialog and empties the reward queue; layers share `z-50`** (P2). `CelebrationLayer.tsx:57-62,77`,
`Dialog.tsx:19,26`. Both listen for Escape on `window`; the toast's Escape calls `clear()`, though its own comment says
"the rest wait behind it". A reward arriving while a dialog is open sits above the scrim. *Fix:* a small layer stack so
only the top layer handles Escape; Escape on the toast calls `next()`; z-index tokens (lane, popover, dialog, toast)
replace `z-50`, `z-20` and the six `z-[n]`.

**S10. The focus ring names an animation that does not exist** (P3). `app.css:152` (`animation: kl-focus …`); no
`@keyframes kl-focus` anywhere. *Fix:* remove it.

**S11. Spacing off the 4-8-12-16-24-32-48-64 scale** (P3). Steps 5 (20px) ×60, 1.5 ×58, 10 ×37 (mostly the page gutter,
40px against the README's 32px), 2.5 ×34, 3.5 ×20, plus `p-[18px]`, `gap-[22px]`, `px-[22px]`. *Fix:* mostly disappears
with `Page` and `Panel`; accept 0.5 to 2.5 inside compact controls; snap the rest.

**S12. Reduced motion leaks** (P2). `app.css:525-532` (the media query zeroes every duration, so a player with the OS
setting gets "Minimal" in CSS while JS gives them "Reduced"); static glows stay under both (Button hover glow, DeviceChip
dot, LessonNode's brass shadow) though the README says to remove glows; JavaScript smooth scrolling ignores the setting
in `Codex.tsx:158-161`, `Settings.tsx:97` and `reading.tsx:293`; `TheoryMap.tsx:82` glides the canvas under Reduced.
*Fix:* let the media query only set `data-motion` and drive all CSS from it; remove decorative glows when motion is not
Full; one helper `scrollBehaviour()` returning `smooth` only under Full; `usePanZoom` animates only under Full.

**S13. Decorative loops** (P2). `app.css:397-404, 422-425`: the streak flame flickers forever even at 0 days
(`rewards.tsx:127`, on Today and Progress); `IdleNotes` bobs four brass bars forever on Review's and My music's empty
states; `kl-ping` pulses the suggested skill forever (`Constellation.tsx:244-246`). Loops are only for what is live.
*Fix:* static flame and bars (one `kl-pop` when the streak changes); the suggestion ping plays two or three times when
it first appears. Keep `infinite` only for live audio.

**S14. Entrance staggers on busy screens** (P2). `kl-rise` with hand-set delays on every Today section
(`Today.tsx:177,302,325,351,452`), on 78 Orchestra cards (`Orchestra.tsx:119-123`, up to 360ms), on Achievements cards
(`Achievements.tsx:25`) and on 75 heatmap cells (`MasteryHeatmap.tsx:51-56`). *Fix:* remove them; keep `kl-rise` for
things that appear because of an action (judgements, quiz explanations, the Next up panel) and the staggered reveal only
on results and the Key map claim.

**S15. Glows used as decoration** (P2). `Button.tsx:9` (`hover:enabled:shadow-glow-brass` on all 46 primary buttons),
`DeviceChip.tsx:30` (glow on the connected dot), `LessonNode.tsx:18-21` (a static 14px brass glow on every mastered node,
three in a row in `progressed-1440/course.png`), the radial brass glow behind the results page. Glows are for the hit
line, a sounding key and a level-up. *Fix:* remove them; hover is `brass` to `brass-bright` plus the press state.

### 3.2 Shared components

**S16. Dialogs neither trap focus nor return it, and six overlays bypass the shared Dialog** (P1). `components/ui/Dialog.tsx:17-30`
focuses its box and closes on Escape, but Tab walks into the page behind and focus is not returned to the opener.
Hand-rolled `role="dialog"` in `NextUp.tsx:141` (not even moved into), `PlayView.tsx:297,319,342` ("Leave this
session?", "Connect your keyboard", "One quick timing check": no `aria-modal`, no focus move), `FullScreen.tsx:36`
(closing leaves focus on `<body>`), `Screening.tsx:71` (focus stays behind it). *Fix:* give Dialog a focus trap (or
`inert` on the app root) and restore focus on close; add a non-modal `Popover` (NextUp, the term pop-up) and a compact
`ConfirmDialog`; move all six onto them.

**S17. Choice cards, chips and the MIDI drop zone hide keyboard focus** (P1). `NewFilmDialog.tsx:39-48, 244-258` and
`MyMusic.tsx:157-184`: a `<label>` around an `sr-only` input. The focus ring lands on the clipped 1px input, so nothing
visible moves while tabbing through Style, Mood, Instruments or onto the drop zone (`fresh-1440/film--new-film-dialog.png`).
*Fix:* a shared `ChoiceCard`/`Chip` whose label shows the ring through `:has(:focus-visible)` (or a global rule
`label:has(> input.sr-only:focus-visible)`), used in the dialog and the drop zone.

**S18. Links styled as buttons have no hover or press state** (P2). `Button.tsx:9-11, 24`: `hover:enabled:` and
`active:enabled:` never match an `<a>`, so the brass "Read chapter 1" on Today and "Read chapter 9" on the mission brief
(both Links) give no hover or press feedback. *Fix:* `hover:not-disabled:` style variants with an `aria-disabled` guard
in `buttonClass`; one change fixes all 19 link-buttons.

**S19. Controls rebuilt by hand without the shared states** (P2). 41 raw `<button>`s in 26 files against 149 `<Button>`s;
only `Button` has a press state. `ErrorScreen.tsx:40-64` copies button classes without hover or press. Three text inputs
re-implement `TextField` with a `focus-visible:border-sky` that is a second focus style (`NewFilmDialog.tsx:289`,
`Welcome.tsx:214`, `MyMusic.tsx:225`; the global input ring still shows, so this is a consistency fault, not a missing
ring). `TextField` is h-10/15px while `Select` and `Button md` are h-9/14px, so a row of them does not line up
(`fresh-1440/settings.png`). The Skill Tree zoom buttons and the Map reset use a "⟲" glyph that renders as an odd "0"
(`progressed-1440/skills.png`, `fresh-1440/theory-graph.png`). *Fix:* `buttonClass` in ErrorScreen; all text inputs
through `TextField` at h-9; `Button size="sm"` with `Icon` for map controls; the shared `ChoiceCard`/`Chip` from S17
for choice cards, key chips, Codex cards and filters.

**S20. Selection: four chip styles and two accent colours** (P2; depends on decision 11). Codex mood pills
(`Codex.tsx:106-118`, cream fill, `h-[30px]`), Film switcher (`Film.tsx:258-271`, brass tint), New film ensemble chips
(`NewFilmDialog.tsx:244-260`), `SegmentedControl` (`stage-300`). Selected and in-use is sky on Orchestra and the Studio
(`StudioPanel.tsx:48,53`, `Orchestra.tsx:136`) and brass on Codex, Film reels and the New film options
(`Codex.tsx:164`, `Film.tsx:266,310`, `NewFilmDialog.tsx:42`). *Fix:* one `Chip`/`ChipGroup` (single and multi-select,
`aria-pressed`, visible ring) and one selected treatment, as decided in 11.

**S21. `SegmentedControl` has no visible label, so the motion setting is unlabelled and filed under Sound** (P1).
`components/ui/inputs.tsx:52-58` sets only `aria-label` on the fieldset; callers add hand-made uppercase spans
(`Settings.tsx:189, 302, 321`), and the Motion control (`Settings.tsx:240-249`) has none: it reads "Full / Reduced /
Minimal" beside "Small sounds for rewards", so a player who needs less motion reads it as a sound level
(`fresh-1440/settings.png`). Practice's `FieldLabel` around a fieldset has the same root (`Practice.tsx:100-106`: the
visible "What do you want to practise?" is not tied to the control named "Drill type"). *Fix:* `SegmentedControl`
renders a visible `<legend>` (sentence case) so no caller can leave it out; remove the hand-made spans; move Motion into
its own "Motion and display" group with a one-line hint ("Reduced keeps the falling notes but drops glows and pulses").

**S22. Headings skip levels** (P3). `Panel.tsx:33` always renders an h3, so Review, Orchestra and Film go h1 → h3;
`CueCard.tsx:63` is h3 under the brief's h1; Course's rail section names are spans. *Fix:* a heading-level prop on
Panel and CueCard (default h2); real headings for rail sections.

**S23. Retire eyebrows at their source** (P2; decision 1). Eight separate implementations of the uppercase label (`Panel.tsx:19-21`
Eyebrow, `inputs.tsx:22-27` FieldLabel, `StatTile.tsx:41`, `Dialog.tsx:39`, `PageHeader.tsx:12`, `Sidebar.tsx:43`,
`Progress.tsx:133` at 10px, `.kl-prose th`), and `Badge.tsx:27` uppercases all content ("19 NOV", "C MAJOR", "NOT OPEN
YET", "WORN"). *Fix:* remove the `eyebrow` props and uppercase classes; a section that needs a name gets a sentence-case
`ui-heading`; labels that repeat their heading go; Badge reads in sentence case; uppercase only for MIDI, BPM, XP.

**S24. Middle dots at their source** (P2; decision 2). 69 strings. *Fix:* a `Meta` component (at most three short facts,
muted, separator `aria-hidden`); rewrite joins of a fact and an explanation ("5 min · helps with …" becomes "Helps with
1.2. 5 min."; "Relaxed · ±120 ms" puts the figure on a second line; "no streak yet · best 5" becomes two elements).

**S25. Monospace scope at its source** (P2; decision 3). 87 uses; mono words wrap and break figures (LevelBar, see S39).
*Fix:* `data-*` classes only on the play surface, its HUD and result tables; elsewhere Hanken with `tabular-nums`
(progress fractions, mission ids, XP lines, dates, numerals in text, heatmap headings and legend, "Reel 1", "Sound oct").

**S26. Boxes at their source** (P2; decision 4). About 36 hand-rolled `rounded-md border border-line bg-stage-100` cards
in 22 files, 19 `rounded-lg` cards and six lit cards, against 18 uses of `Panel`. *Fix:* every remaining card goes
through `Panel` (tones: plain, lit, inset); lists become divided rows (`Row`, `RowList`); page sections sit on the stage
under a heading.

**S27. More than one brass action per view** (P2; decision 6). On `progressed-1440/today.png` the Next up "Get it"
(`NextUp.tsx:58-60`, primary when ready) and the hero's "Read chapter 9" are both brass, and `SetupNotice.tsx:36` adds a
third when a keyboard is unmeasured; the sidebar's due counts are solid brass pills (`Sidebar.tsx:55`). Elsewhere: the
locked mission brief (brass "Read chapter 9" above a dimmed brass "Start mission", `progressed-1440/mission-2-4.png`),
Your Film ("Play the Screening" and "Play the reel", `Film.tsx:280-287, 351-357`), Skill Tree ("Open the full canvas"
and "Drill it", `SkillTree.tsx:118-122`, `NodePanel.tsx:93`), the Map of ideas ("Open the full canvas" and "Read this
chapter", `TheoryGraph.tsx:150`, `ChapterCard.tsx:148`), Wardrobe (a brass "Wear it" on every owned look,
`Wardrobe.tsx:125`), side quests (a brass "Play N keys" on every card, `QuestCard.tsx:136`), the Engine lab (twelve
"Play the film", `Lab.tsx:248-254`). *Fix:* in each, the action that serves the screen's job keeps brass and the rest
become secondary: the mission on Today; "Drill it"; "Read this chapter"; "Play the reel"; the first unfinished quest;
nothing on the Lab. Notices use secondary; sidebar counts use `stage-300` pills with ink text.

**S28. Brass used for state, not action** (P2). `inputs.tsx` (every Switch, the Slider track and thumb, selected key
chips in Practice), `LessonNode.tsx:18-21` (done missions as solid brass discs), Today's ticked plan steps and daily
tasks (`Today.tsx:278-281, 428-429`), the play footer's done steps (`PlayView.tsx:618`), the Act progress bar
(`Course.tsx:113`), the results eyebrows and brass-mixed border (`PlayResults.tsx:177, 198, 213-216`), Practice's brass
gradient card and brass chord subtitles (`Practice.tsx:93, 492-494, 516`). *Fix:* completion in `success` or an ink tick
on `stage-200`; switches and sliders in the selection treatment; brass kept for the one action, XP and level, stars, the
hit line and chord roots.

**S29. Feedback and note-role colours carry other meanings** (P2). Callouts tint "In the orchestra" `note-seventh` and
"Example" `note-fifth` in the same chapter that teaches those colours as 7th and 5th, and "Watch out" uses the lock icon
(`Callout.tsx:185-197`, `fresh-1440/theory-cc-9.png`); lane effort badges and My music fit badges use success and
warning for "easy" and "hard" (`Film.tsx:411-422`, `MyMusic.tsx:388`); Course's "Needs 37+ keys" uses warning for
neutral information shown to every 25-key player (`fresh-1100/course.png`); NodePanel tier bars use warning and sky
(`NodePanel.tsx:78`). *Fix:* callouts on one neutral surface with an ink-muted label and a kind icon (sky only for "At
the keyboard", warning with an alert icon for "Watch out"); difficulty and keyboard-size notes in neutral ink with words.

**S30. Mastery tiers are drawn three ways** (P2). `MasteryHeatmap.tsx:13-16, 78` mixes brass into `stage-200` (its legend
shows "Silver" as tan); `Constellation.tsx:15-21` uses the `tier-*` tokens (silver is grey); `NodePanel.tsx:78` uses
brass, warning and sky (`progressed-1440/progress.png`, `progressed-1440/skills.png`). *Fix:* one tier encoding on the
`tier-*` tokens, always with the tier name, in a shared component.

**S31. Bodoni well over twice per screen, much of it from shared components** (P2). Today has six (wordmark, greeting,
mission title, streak "0", rank "10", "Arranger"; `progressed-1440/today.png`); the Codex about 33 (every card title and
italic, `fresh-1440/codex.png`); the Theory index about 47 (numerals, italic summaries; `fresh-1440/theory.png`); every
glossary row; every chapter question prompt, figure title and pager title; Film's six reel titles; Lab's six headings;
Course's Act title and every Cue row; the Cue brief sets "Title Card" in Bodoni twice, 48px then 32px
(`fresh-1440/mission-1-C.png`); the play view's header title, prompt and judgement together. Sources:
`rewards.tsx:87,94,134`, `PageHeader.tsx:13`, `reading.tsx:119,131,204,332,340`, `Glossary.tsx:88`,
`LiveFigure.tsx:201,234,248`, `CueCard.tsx:63`, `LessonNode.tsx:88-90`. *Fix (with decision 8):* page title plus one
musical moment. Streak and rank numerals in Hanken 600 with tabular figures (not mono, decision 3); the rank name in
Hanken; CueCard drops its title under an h1 with the same text; card, row, prompt, figure and pager titles in
`ui-heading`; the Codex italic feeling only on the featured entry; the play header title in Hanken.

**S32. Async updates are not announced** (P2). `PlayView.tsx:548-550` remounts `Judgement` (which carries its own live
region) with `key={player.last.id}`, so each grade arrives in a newly inserted live region, which screen readers commonly
skip; Calibrate's step and problem messages change on key presses with no live region (`Calibrate.tsx:124-131, 158-164`);
quiz judgements, the played-answer line and the chapter Reward (`reading.tsx:254-261`, `Question.tsx:95-111,133-137`,
`ChapterPage.tsx:97-112`); Settings backup and restore messages (`Settings.tsx:391-406`, a failed backup is silent);
the MIDI save error on results looks like help text (`PlayResults.tsx:363-367`); the Lab's "Copy my marks". *Fix:* a
persistent `LiveRegion` (polite) per screen that receives the latest text; Judgement becomes purely visual; errors use
the danger tone and `role="alert"`.

**S33. Three notice banners, three looks** (P3). `SetupNotice.tsx:32-34`, `AudioNotice.tsx:16-18`, the play-view hint.
*Fix:* one `Notice` (guidance, warning, danger; icon; one action slot; `role="status"`, or `alert` for danger).

**S34. Without a MIDI keyboard, theory check questions cannot be answered and the on-screen keys need a pointer** (P1).
`components/theory/Question.tsx:112-119` renders `Keyboard` with no `onKey` and judges only `useDevice().held`;
`ChapterPage.tsx:44-57` counts a chapter done only when every question is answered, and Crash Course chapters with
questions have no "I've read this" fallback. 11 of 12 Crash Course chapters have one to three play questions (checked
in `crash.json`), so a player without a MIDI keyboard can never pass them or place out of them, though the Theory intro
promises "with your MIDI keyboard, or by clicking its keys" (`fresh-1440/theory-cc-1.png`, sidebar "No keyboard
connected"). Missions can still be opened with "I already know this", which is why this is not worse. Separately,
`Keyboard.tsx:66-102` renders keys as `div`s with `onPointerDown` inside `role="img"`: the play view's "Use the on-screen
keys" cannot be reached from the computer keyboard. *Fix:* when `onKey` is set, Keyboard renders keys as buttons with
the note name and drops `role="img"`, plus a toggle mode for chords and a computer-keyboard note row (A to K) in the play
view; `PlayQuestion` uses it when no device is connected, with a "Check my answer" button and the prompt "No keyboard
connected: choose the keys on screen, then check".

**S35. Small preview keyboards print unreadable note names** (P2). `Keyboard.tsx:132-153` prints a 9px name on every
black key regardless of width; in Practice's 290px preview the labels spill onto the white keys and overlap
("C♯2D♯2"), burying the R, 3, 5 labels that are the point (`fresh-1440/practice.png`). *Fix:* skip names below a key
width; keep degree labels.

**S36. Lane and key spell the same note differently** (P3). `lib/music.ts:11, 42-45`: the lane block reads "D♭", the
key under it "C♯3" (`fresh-1440/play--mid-exercise.png`). *Fix:* keys take the target's spelling when a target carries
a label.

**S37. Hard-coded locales; dates without a year** (P3). `rewards.tsx:82` (`en-US`), `Today.tsx:147, 378, 511`,
`Achievements.tsx:32-35`, `Theory.tsx:31` (`en-GB`); earned dates read "19 NOV" with no year; counters print
"312 / 1000" unformatted (`rewards.tsx:219`). *Fix:* `Intl` with no locale argument; add the year when it is not this
year; one number format for counters.

**S38. Units run into numbers; an all-zero sparkline looks like a full bar** (P3). `StatTile.tsx:45` (`ml-0.5`, so "0min",
"1min"), "+49 XP" with an ordinary space (`PlayResults.tsx:217`), `StatTile.tsx:5-22` draws a flat brass line under
"0 min" (`fresh-1440/progress.png`). *Fix:* a non-breaking space before word units; no sparkline when every value is
zero, as Accuracy already does.

**S39. LevelBar's XP line wraps mid-figure** (P2). `rewards.tsx:96-101`: "330 /" on one line and "950 XP" on the next,
"Next:" above "Orchestrator", on Today and Progress (`progressed-1440/today.png`, `progressed-1440/progress.png`); it gets
worse as rank names lengthen. *Fix:* "Next: Orchestrator" on its own line, each figure `whitespace-nowrap`; test at
320px with "Orchestrator".

**S40. Developer words in front of the player** (P2). The Engine lab in the production sidebar, its h1 and intro
("Music from the new engine…", toggles "New engine / First composer"; `AppShell.tsx:28, 38`, `Lab.tsx:167-169, 228-229,
246`; see decision 9); the sound credits print `app/scripts/build-packs.mjs`, "tonejs-instruments", "Opus"
(`audio/credits.json`, shown on Orchestra and in Settings); About prints "Electron 45.2.1 · Chrome 156…"
(`About.tsx:24-29`); Film says "Generated films are heard with the whole orchestra…" (`Film.tsx:488`, and a
"generated" fallback label at 253); the Wardrobe Stage thumbnail prints effect ids ("dust", "aurora",
`SkinPreview.tsx:122`). *Fix:* the Lab per decision 9; credits in plain words ("Keyline trims, levels and compresses these
recordings, so they are not the original files.") keeping licence and author, in a `max-w-prose` column; "Keyline 0.1.0"
with a "Copy version details" button; "Films you compose here…"; written captions or none for effects.

**S41. Title Case** (P2; with decision 10). Sidebar labels "Your Film", "Skill Tree", "Mood Codex" (`AppShell.tsx:25-33`);
103 of 205 Deep Theory titles and the part names (`content/theory/generated/deep-index.json`, shown in rows,
breadcrumbs, links and map chips); achievement names ("Every Scale in the Book", `shared/achievements.ts`); "Play the
Screening" (`Film.tsx:286`, `Screening.tsx:375`); "All of Theory" (`Theory.tsx:190`). *Fix:* per decision 10;
normalise vault titles in `parse.ts`; extend `ui-check`'s title-case rule to NAV arrays and content.

**S42. Straight quotes in theory content** (P3). `crash.json` has 23 straight apostrophes and 38 straight double quotes
and no curly ones; `TheoryGraph.tsx:147`. *Fix:* a smart-quote pass in the content build.

**S43. The inline map swallows page scroll; two hints disagree** (P2). `lib/panzoom.ts:91-107` always calls
`preventDefault` on wheel, so scrolling past the 680px map on `/theory/graph` zooms it instead; the page says "scroll to
zoom", the full canvas "Ctrl and scroll to zoom · scroll or drag to move". *Fix:* inline, an unmodified wheel scrolls the
page and Ctrl/⌘ or pinch zooms; one hint string for both.

**S44. Raw hex and a teal-to-purple glow in stage effects and overlays** (P3). `CueCinematic.tsx:342,347,353`
(`bg-[#05060a]`), `Screening.tsx:70-80` (same), `StageFx.tsx:206-250` (five hex values; "aurora" draws hue 170 to 280
glows behind the lane all session). *Fix:* `stage-0` with an opacity modifier; read StageFx colours from tokens; retune
"aurora" to the stage and brass family. (StageFx is the player's own Wardrobe choice and stops under Reduced, so this
stays P3.)

**S45. Headings do not balance** (P3). `PageHeader.tsx` and the chapter h1 lack `text-wrap: balance`: "Diatonic chords and
Roman / numerals" at 1100 (`fresh-1100/theory-cc-9.png`), "playing." alone on Welcome's second line
(`fresh-1440/welcome.png`). *Fix:* `text-balance` on every display heading, in PageHeader, Dialog and the prose h1.

**S46. Chapter text ignores the Prose rule** (P2). `ChapterBody.tsx:32, 48` sets `text-[17px]/[28px]` inside a 720px
column (`ChapterPage.tsx:195`), about 88 to 90 characters a line, and lists lose their bullets and numbers because
preflight strips `list-style` (`fresh-1440/theory-cc-1.png`, `theory-dt-v1-02-11-05.png`). The README sets chapters in
`Prose`, 68 characters, 16/27, and `.kl-prose` in `app.css:182` already does it. *Fix:* render the chapter column through
`.kl-prose` and drop the per-block sizes.

**S47. The mastery heatmap has no accessible names and tiers show only by brightness** (P2).
`MasteryHeatmap.tsx:30-63`: 75 cells are `span title=…` in a `div` grid; a screen reader hears only the row labels.
*Fix:* a `<table>` with row and column headers and a visually hidden tier name per cell (with S30); lit cells may link
to drill that key.

**S48. The achievement padlock means "has no counter", not "locked"** (P2). `rewards.tsx:191, 205`
(`hidden = !unlocked && !progress`): "First notes" shows a padlock and "Perfectionist" a star though both are equally
unearned (`fresh-1440/achievements.png`). *Fix:* the category icon on every unearned card, dimmed; a padlock only for
secret achievements.

**S49. Streak day letters are 9px** (P3). `rewards.tsx:148, 152-158`: below the smallest type token (`text-note`, 10px),
in `ink-faint` on `stage-100`, with raw state ids as tooltips ("done", "frozen"). *Fix:* `text-label` in `ink-muted`;
titles "Goal met", "Freeze used", "Today".

**S50. Next up uses generic and internal words** (P2). `NextUp.tsx:20-28, 45-46, 58-60`: rows end in "Go" or "Get it"
beside a kind tag "Look" (the internal word for a skin) or "Ready"; it appears on every screen through the shell.
*Fix:* name the action ("Play a mission", "Unlock the studio room"); "Keyboard style" for skins, or no tag.

## 4. Fixes per screen group

Codes in brackets point to the system fix that covers the rest of that screen's problems.

### 4.1 Today, Course, missions, Review

Also covered by: S3 (Course at 1100), S14, S15, S16 (Next up panel), S18, S22, S23 to S28, S31, S39, S50.

**H1. Today has three competing "next" signals** (P2). `Today.tsx:122,155,182`; `NextUp.tsx:163-173`;
`AppShell.tsx:184-186`; `fresh-1440/today.png`, `today--next-up-open.png`. The intro says "Your next mission is below",
but the first block below is a full-width "Next up" panel for a cosmetic goal ("Walnut keys, Reach level 2"); then the
hero's "Up next" badge; the header pill repeats the goal; the session plan repeats "Daily tasks 0 of 2 done". "Next up"
and "Up next" name two different things. *Fix:* the mission hero is the first block after notices; the cosmetic goal
lives only in the header pill (hidden on Today, or the Today panel goes and the pill stays) and is renamed ("Almost
unlocked"); the plan's daily-tasks line links to the tasks instead of repeating them. Reserve the header's right inset
only where window buttons are on the right.

**H2. Today's hero offers four actions** (P2). `Today.tsx:213-243`; `progressed-1440/today.png`: "I already know chapter
9", "Read chapter 9", "See the course", "Open mission" in one row. *Fix:* "Read chapter N" plus "I already know it" as a
quiet link; the title links to the brief; "See the course" goes (the sidebar has it); "Open mission" appears once the
chapter is read.

**H3. Fresh Course has no starting point** (P2). `Course.tsx:255-293`; `LessonNode.tsx:9-27, 115`; `fresh-1440/course.png`.
1.1 is "locked" with the same lock and muted text as 1.2 to 1.9; "Up next" shows only for "current"; the way in is a
12px "Read it" in a detached strip. *Fix:* a "reading" state shown as the current row with "Up next" and "Read chapter
1" inside the row.

**H4. A locked mission brief names the blocker but does not link to it, and shows disabled actions** (P2).
`MissionBrief.tsx:137-156, 224-239`; `fresh-1440/mission-1-3.png`, `mission-1-C.png`, `progressed-1440/mission-2-4.png`.
"Unlocks after 1.2 (Five fingers, one position)." is plain text above a dimmed "Start mission", a disabled "Prove it" and
"Already know this?" copy that cannot apply; the locked Cue hides its button instead. *Fix:* one brass link to the
blocking mission or chapter ("Go to 1.2, Five fingers, one position"); hide Start, Prove it and the copy until open;
"Read chapter 9" without repeating the title.

**H5. A finished mission is a dead end, and the Cue still promises "opens the next Act"** (P2). `MissionBrief.tsx:186-187,
225-227`; `progressed-1440/mission-1-3.png`, `mission-1-C.png`. *Fix:* with stars, the next open mission is the primary
("Next: 1.4 Notes that join up") and "Play again" secondary; the Cue reward line reads "Opened Act 2" once earned.

**H6. Review's empty state has no next step, and it contradicts Today** (P2). `Review.tsx:15-20, 72-80, 87`; `Today.tsx:127-129`;
`fresh-1440/review.png`, `progressed-1440/review.png`, `progressed-1440/today.png`. "Carry on with your next mission…"
with no link; Today says "Nothing is due today" while Review lists five skills "later today", because `whenDue` rounds
days. *Fix:* one link to the next mission; due labels by calendar day; Today says "Nothing due yet; 5 later today".

**H7. Tabs and filters are not in the route** (P2). `Course.tsx:36-37, 187` reads `?tab=keys` once at mount and never
writes it, so "Open the map" or a Key goal pressed while on Course does nothing visible (`fresh-1440/course-tab-keys.png`
is identical to `course.png`); Skill Tree's Map/List and filters (`SkillTree.tsx:36-37`) and the Wardrobe slot tab
(`Wardrobe.tsx:25-26`) reset on every visit. *Fix:* derive from `useSearch` every render and set with
`navigate({ search, replace: true })`.

**H8. Today's lower half: equal tiles and orphaned half-rows** (P3). `Today.tsx:177-178, 350-449`; `progressed-1440/today.png`,
`fresh-1100/today.png`. Four equal tiles squeeze "Soft, medium, loud" onto three lines; at 1100 the session plan and
daily tasks sit alone beside empty space. *Fix:* daily tasks and the weekly challenge near the session plan (things to
play); streak and rank as a compact status line; explicit grid templates per width.

**H9. Every Course row repeats "Unlocks after 1.x (title)"** (P3). `LessonNode.tsx:113`, `Course.tsx:265`;
`fresh-1100/course.png`. *Fix:* in a linear Act, give the reason only where it differs from "the mission above"; keep it
in the brief and the `aria-label`.

**H10. "What you'll play" repeats the mission title as every step's title** (P3). `MissionBrief.tsx:196, 207`;
`fresh-1440/mission-1-3.png` (three steps titled "Soft, medium, loud"). *Fix:* lead with the instruction; show a step
title only when it differs.

**H11. Small copy slips** (P3). A zero streak says "Reach 30 minutes today to keep it going" (`Today.tsx` streak
widget): "Play 30 minutes today to start a streak". A straight apostrophe in "a key's scale" (`Course.tsx:305`). The
CueCard eyebrow "Act 1 Cue · Boss challenge" repeats the Cue badge and uses gamer jargon: "Act 1 Cue". Daily tasks' only
button reads "+30 XP" (`Today.tsx:442-444`): "Start task", with "+30 XP" as a quiet note.

### 4.2 Play view, results, Practice, first run

Also covered by: S3 (Practice at 1100), S8, S16 (play overlays), S21 (Practice labels), S27, S28, S31, S32, S34, S35,
S36, S38, S44, S45.

**PL1. Results put the next step below the fold** (P2). `PlayResults.tsx:304-318`; `fresh-1440/play-results--after-session.png`.
"Done" and "Play it again" sit at about y=1048 and 1139 at 1440×900; at 1100×720 the first viewport holds only the
headline and "How it went". *Fix:* the action pair directly under the headline and "How it went"; tiles, per-exercise
rows and the export follow as detail.

**PL2. The play header holds ten equal-weight controls** (P2). `PlayView.tsx:361-446`; `fresh-1440/play--mid-exercise.png`.
Leave, progress, Wait/Tempo, a metronome disabled in Wait mode, instrument, articulation, three sound-octave controls,
icon-only Hear it and restart, the device chip; then an instruction banner that repeats the title. *Fix:* keep Leave,
progress, mode, Hear it and restart; fold instrument, articulation, sound octave and metronome into one "Sound" popover;
hide the metronome in Wait mode; start the instruction with the action.

**PL3. Generic primary labels** (P2). `Welcome.tsx:221, 350` ("Continue", both brass); `PlayResults.tsx:316` ("Done",
which actually goes to `returnTo`). *Fix:* "Play my first notes", "Choose where to start", and "Back to Today" / "Back
to the course" / "Next mission" from `returnTo`.

**PL4. Welcome promises "no set-up" beside "Skip set-up"** (P2). `Welcome.tsx:193-194, 224`; `fresh-1440/welcome.png`.
*Fix:* "Skip to Today"; keep "In a moment you will play four notes".

**PL5. Calibrate's Cancel sits beside a setting it cannot undo** (P2). `Calibrate.tsx:173-196` (`update({ middleC })` at
182); `fresh-1440/setup-calibrate.png`. Middle C naming saves at once, but Save and Cancel are bottom-aligned with it.
*Fix:* Save, Cancel and "Measure again" under the measuring panel; middle C as its own section ("Saved straight away").

**PL6. Calibrate ignores "MIDI unavailable"** (P2). `Calibrate.tsx:124-127` says "Plug in your keyboard to begin." when
the status is denied or unsupported; Welcome and SetupNotice handle it. *Fix:* reuse SetupNotice's wording with "Open
Settings".

**PL7. The results empty state is weaker than the play view's** (P2). `PlayResults.tsx:134-144`; `fresh-1440/play-results.png`
against `fresh-1440/play.png`: one muted line on a different background. *Fix:* one empty-state layout for both
("No session to show", "Results appear here after you finish a lesson or drill.", one action).

**PL8. "Sound oct 0" is cryptic and explained only on hover** (P3). `SoundOctave.tsx:10-23`; DeviceChip's "Oct +1" means
something else. *Fix:* "Sound: normal / 1 octave up" in Hanken, explained in the Sound popover; DeviceChip "Octave
buttons +1".

**PL9. Results restate the same numbers three times** (P3). `PlayResults.tsx:266-296`: a sentence, four equal tiles, then
per-exercise rows. *Fix:* one measured line or the rows; drop the tiles or keep the one figure that matters for the next
star.

**PL10. Practice small copy** (P3). `Practice.tsx:552, 264`: the preset placeholder lacks "…"; the section is "Saved
drills" but the button says "Save as preset". *Fix:* "Ten-minute key warm-up…", "Save this drill".

### 4.3 Theory, chapters, glossary, placement, Map of ideas

Also covered by: S2 (ways back and widths), S3 (index at 1100), S12, S16 (full canvas), S23, S27 (map), S29 (callouts),
S31, S32, S34 (play questions, P1), S41, S42, S43, S45, S46.

**T1. The Theory index does not say where to start** (P2). `Theory.tsx:88-136`, `reading.tsx:139`; `fresh-1440/theory.png`.
11 brass "Unlocks missions" badges, 10 brass numerals and a brass-bordered aside; nothing marks chapter 1 on a fresh
profile. *Fix:* neutral badges and ink numerals; one "Start with chapter 1 / Continue with chapter N" line beside the
placement offer at the top of Part 1.

**T2. Answer letters A to D collide with note-name answers** (P2). `reading.tsx:238-246`; `fresh-1440/theory-cc-1.png`
("A C", "B D", "C F", "D A"). *Fix:* drop the letters (or numerals bound to number keys); options 2×2.

**T3. Map of ideas: part labels collide with dots and each other** (P2). `TheoryMap.tsx:140-156`; `fresh-1440/theory-graph.png`
("Crash Course" over its own nodes, "The 24 keys" touching "Chord roles"). *Fix:* a collision pass that nudges labels
outwards, in sentence case at label size without tracking.

**T4. Map nodes are hidden from assistive technology and cost up to 217 tab stops** (P2). `TheoryMap.tsx:114-120` (`svg
role="img"` makes its children presentational), `:174-186`. *Fix:* `role="group"` with the label; one tab stop with arrow
keys roving, or rely on "Find a chapter".

**T5. The term pop-up's link cannot be reached by keyboard, and Escape does not close it** (P2). `TheoryTerm.tsx:89-140`;
`fresh-1440/theory-cc-9--term-popover.png`. Portalled to the end of `<body>`, it closes on blur. *Fix:* a disclosure on
the shared `Popover` (S16): Enter opens it, focus moves in, Escape closes; hover remains a convenience.

**T6. The glossary's A to Z is below the fold and does not move the list** (P2). `Glossary.tsx:78, 97-110`;
`fresh-1440/theory-glossary.png`. *Fix:* letters above the list; `scrollIntoView({ block: 'nearest' })`; labels ("Jump
to terms starting with L").

**T7. Placement: "Leave" drops all answers silently; the result does not lead on** (P2). `Placement.tsx:86-91, 125-129`.
24 questions held in component state; the result's only button is "Back to Theory". *Fix:* confirm before leaving
after the first answer (or keep progress in the store); the result's primary is "Start chapter N".

**T8. An unknown Deep Theory part renders a blank page** (P2). `Theory.tsx:183-184` returns `null`. *Fix:* the same
not-found state as ChapterPage, with a way back.

**T9. Fact tables render an empty header row** (P3). `ChapterBody.tsx:62-74`; `fresh-1440/theory-dt-v1-02-11-05.png`.
*Fix:* skip `<thead>` when every head cell is empty.

**T10. No loading state for chapters** (P3). `ChapterPage.tsx:165` shows an empty `div` while the dynamic import
resolves. *Fix:* the breadcrumb and "Opening the chapter…".

**T11. The placement rail says "Next" for every later section, and the count appears twice** (P3). `Placement.tsx:67,
96-104, 148`; `fresh-1440/theory-placement.png`. *Fix:* "Later" (or nothing); keep one counter.

**T12. Glossary symbol entries and the empty search look broken** (P3). `Glossary.tsx:64, 78-96`: "+" and "°" as tiny
Bodoni glyphs; an empty bordered box when nothing matches; the placeholder "Search". *Fix:* a fixed glyph cell; hide the
empty box; "Search, or type a chord such as F♯m7…".

**T13. Map of ideas: dead and unclear controls** (P3). `TheoryGraph.tsx:77-105, 135, 162-170`: "Near a chapter (choose
one)" does nothing until a dot is chosen; chip "CC"; the search list has no empty row, arrow keys or Escape, and uses
`shadow-lg`. *Fix:* disable "near" with a hint; "Crash Course"; empty row, arrows and Escape; `shadow-raised`.

**T14. The row status glyph reads as a button; the outline never shows where you are** (P3). `reading.tsx:147-157,
274-311`; `ChapterPage.tsx:306`. *Fix:* show the glyph only for read or passed, without the ring; a scroll-spy passes
`current`.

**T15. "Counts towards Scholar" and an arrow in link text** (P3). `ChapterPage.tsx:284`, `ChapterCard.tsx:118`. *Fix:*
"Mark it as read; it counts towards the Scholar achievement."; `chevronLeft` icon instead of "←".

### 4.4 Mood Codex, Orchestra, Your Film, Engine lab, My music

Also covered by: S8, S13 (IdleNotes), S14 (Orchestra), S16 (New film dialog, Screening), S17, S20, S22, S27, S29,
S31, S40 (Lab, credits, "generated"), S41, S44.

**L1. Locked Codex cards dim their own instructions below readable contrast** (P1). `Codex.tsx:165` (`opacity-55`),
`184-186`; `fresh-1440/codex.png` (all 15 cards). The 13px `ink-muted` line "Opens when you play I-II once…" falls to
about 3.1:1, under 4.5:1, and it is the card's only actionable content. Orchestra dims locked cards to 80%
(`Orchestra.tsx:120`), Film differently again. *Fix:* no whole-card opacity; the lock icon, a desaturated keyboard and
`ink-faint` on the title only; one locked treatment for Codex, Orchestra and Film.

**L2. Destructive actions without confirmation** (P1). `Film.tsx:202-206, 296-298` (and 240-242 in the damaged state):
"Delete this film" deletes the title and the player's played parts at once. `Practice.tsx:596`: "Remove" deletes a saved
drill at once, right next to "Edit". *Fix:* My music's pattern: an inline "Delete “<title>” and your playing in it?"
with a danger button and "Keep it" (or an Undo toast); move Remove away from Edit.

**L3. Your Film, first run: a disabled brass button, and the real step is an inline link** (P2). `Film.tsx:280-287,
335-347`; `fresh-1440/film.png`, `fresh-1100/film.png`. *Fix:* with no music yet, one primary "Score reel 1: Title Card";
the screening button appears once a reel has music.

**L4. A disabled "Play this part" explains itself only in a tooltip** (P2). `Film.tsx:424-443`. *Fix:* visible text in
the lane row ("Wider than your 25 keys").

**L5. Choosing a Codex card scrolls away from keyboard focus** (P2). `Codex.tsx:158-161`. *Fix:* focus the featured
section after choosing (`tabIndex={-1}`); scroll behaviour from S12.

**L6. Codex first run: the featured panel repeats the first locked card and says it twice** (P2). `Codex.tsx:72-76,
133-141`; `fresh-1440/codex.png`. *Fix:* feature the entry closest to opening (or the one linked to the current
mission) and say why; one sentence and one action; mark the featured card in the grid.

**L7. Codex copy points to a drill "below" that is not there, and writes numerals three ways** (P2). `Codex.tsx:233-234,
170, 185`: "I – II", "I-II", "I - II"; unexplained "IV/1"; "notes a step apart" set as a formula. *Fix:* "Practise it: a
short drill plays I–II in a few keys…"; one shared numeral formatter; "IV over 1" or a term pop-up.

**L8. Orchestra opens with the studio shop, mostly disabled on first run** (P2). `Orchestra.tsx:88-95`,
`StudioPanel.tsx:64, 83-89`; `fresh-1440/orchestra.png`, `fresh-1100/orchestra.png`. Six of seven Studio cards say
"Needs n more"; the current instrument is a small badge further down; rooms and microphones have no headings. *Fix:* open
with "Your instrument: Grand piano. Room: Dry booth. Mic: Close."; the Studio below the families or collapsed until
credit exists; "Room" and "Microphone" headings.

**L9. Orchestra: 78 cards on a 6,000px page with nothing to jump by** (P2). `Orchestra.tsx:96-184`;
`fresh-1440/orchestra.png` (6,161px). The expressive-mode paragraph prints on more than 20 cards. *Fix:* a family jump
bar or an Owned / All filter in the route; the expressive rule once per family header and an "Expressive" badge per card.

**L10. Orchestra ranges ignore the middle C setting** (P2). `RangeBar.tsx:13-15, 31-37` (`noteName(x, 4)`); the default
setting is C3 and My music honours it. *Fix:* read `middleC` from settings.

**L11. My music: "Practise" does nothing if a piece cannot be loaded** (P2). `MyMusic.tsx:443-447` returns silently.
*Fix:* "This piece couldn’t be opened. Your other music is safe. Remove it and import the file again." with Remove.

**L12. Engine lab: "Copy my marks" gives no sign it worked** (P3; a developer page, see decision 9). `Lab.tsx:147-161,
170-173`. *Fix:* "Copied 4 marks" in the page's live region (S32).

**L13. Film lanes end at different edges** (P3). `Film.tsx:373` (`grid-cols-[200px_1fr_auto]`); `progressed-1440/film.png`.
*Fix:* a fixed action column (or subgrid).

**L14. Small copy slips** (P3). "0 credit to spend", "earns two credit" (`StudioPanel.tsx:76, 79`); "Hear any of them"
though locked instruments cannot be heard (`Orchestra.tsx:86`); "strings quest 3.5" (`:150`); 25 buttons named only
"Hear" or "Use" (`:155-161`); "The reel could not be rendered." (`Film.tsx:165`). *Fix:* "2 credits to spend"; "Hear the
ones you have"; "Earn it by passing mission 3.5"; `aria-label` "Hear Violin" and the visible "Play with this"; "The reel
couldn’t be saved as audio. Try again, or export the MIDI instead."

**L15. New film dialog: the title is buried and "Surprise me" reads as a title action** (P3).
`NewFilmDialog.tsx:282-295, 288`; `fresh-1440/film--new-film-dialog.png`. *Fix:* Title at the top (or in the footer by
"Compose the film"); the reroll renamed "Another version" and placed with the music choices; an example placeholder
ending in "…".

### 4.5 Progress, Skill Tree, Achievements, Wardrobe, Settings

Also covered by: S7, S12, S13 (flame, ping), S14 (heatmap, achievements), S16 (full canvas), S19 (zoom buttons), S21
(motion setting, P1), S27, S30, S31, S37, S38, S39, S40, S41, S47, S48, S49; H7 (tabs in the route).

**Y1. A fresh Skill Tree is an empty sky with one unnamed circle** (P2). `Constellation.tsx:97-125, 244-246, 272-291`;
`fresh-1440/skills.png`. *Fix:* always label the suggested node ("Start here: Touch") or open its panel by default with
"Drill it"; a one-line canvas hint.

**Y2. Skill Tree nodes are nameless; sector labels sit on nodes; tiers have no legend** (P2). `Constellation.tsx:175-193,
272-291`; `progressed-1440/skills.png`, `progressed-1100/skills.png` ("Progressions" drawn across a node). *Fix:* label lit
nodes and the suggestion permanently; keep sector labels clear of nodes; a tier legend in the map frame (S30).

**Y3. The suggested skill is brass on the map and sky in the panel** (P2). `Constellation.tsx:244-246`, `NodePanel.tsx:56`.
Sky is guidance ("Up next") in the README. *Fix:* a still sky ring (the loop goes with S13).

**Y4. Progress has no next step, and the heatmap takes the page even when almost empty** (P2). `Progress.tsx:63-117`;
`fresh-1440/progress.png`, `progressed-1100/progress.png`. A bare "–" for accuracy, a brand-new player told the week
"keeps everything you have learned fresh", nothing operable; at 1100 the heatmap is about 900px tall and pushes rank and
streak below the fold. *Fix:* lead with one sentence on the weakest area and one link to work on it; first-run copy
("Play your first mission and this page starts to fill"); collapse untouched rows ("21 keys not started yet").

**Y5. "Skills at silver or better 5 / 5" reads as finished** (P2). `Progress.tsx:35-36, 83`; `progressed-1440/progress.png`
while Skill Tree says "5 of 89 skills begun". *Fix:* "5 skills at silver", or "of 89".

**Y6. Achievements: 45 identical cards in a fixed order bury the closest goals** (P2). `Achievements.tsx:41-55`;
`progressed-1440/achievements.png`. *Fix:* headings "Earned", "Closest", "Still to earn"; unearned sorted by progress;
rows with dividers (decision 4).

**Y7. The Wardrobe preview loops forever and drives React state 25 times a second** (P2). `SkinPreview.tsx:47-54`
(`setInterval` 40ms into state), `151-156`. Breaks "anything moving for more than 5 seconds can be paused" and react.md
(no per-frame values in state). *Fix:* play the phrase on open and on each try-on, then rest (or a pause/replay control);
drive the clock with a ref or `requestAnimationFrame`.

**Y8. Settings small rules** (P3). `text-sky-300` is not a token, so the Orchestra link renders as muted body text
(`Settings.tsx:232`); the name placeholder is a question (`:368`); "Grade how hard I play" switches to the first person
(`:350`). *Fix:* `text-sky`; "Sam…" or none; "Grade how hard you play (velocity) in lessons about dynamics".

**Y9. Wardrobe and Settings disagree about buying** (P3). "There is nothing to buy" (`Wardrobe.tsx:57`) against "what you
bought for the Studio" (`Settings.tsx:432`). *Fix:* "what you have set up in the Studio with your credit".

## 5. What the redesign workflow will and will not change

**Prerequisites for the "after" set.** The progressed profile in `app/e2e/shots.mjs` reads no theory chapters, opens no
Codex entry, saves no My music piece and never shows a composed film, the import review, the chapter Reward, the
placement result, the Skill Tree node panel, the full canvas or the Wardrobe Title and Effects tabs. Seed those and add
the states before the redesign runs, so before and after can be compared where the risk is.

**Will change.**
- The system first, in the order above: tokens (type steps, containers, radii, rings, z-index, motion durations, the lit
  surface, the accidentals font), `app.css` (reduced motion, glows, loops, the dead focus animation), then the shared
  components (`Page`, `Dialog`, `Popover`, `ConfirmDialog`, `ChoiceCard`/`Chip`, `SegmentedControl` with a legend,
  `TextField`, `Meta`, `Notice`, `LiveRegion`, `Panel` tones and heading levels, `Badge`, `Keyboard`, `LevelBar`,
  `StatTile`, the tier encoding), and the design-system README so it says what `decisions.md` says.
- Decisions 1 to 7 everywhere they apply, and 8 to 12 once the product owner answers.
- Then each screen group's local findings: hierarchy and the one primary action, empty, first-run, locked and finished
  states, copy, and the remaining motion.
- `ui:check` turns the counted patterns (eyebrow, uppercase, middle dot, mono, panel, arbitrary pixels) into enforced
  rules with the decided exceptions, and its baseline only goes down. Its `outline-none` rule should learn that the
  global input rule covers text fields (see the drops below), or the redundant classes go.

**Will not change.**
- The stack, routes, stores, IPC calls, tests and the e2e harness.
- What the sidebar holds and which page holds what (R1's progressive reveal), except the Engine lab if decision 9 says
  "now".
- The brand foundations: stage colours, brass as the one accent, Bodoni Moda, Hanken Grotesk, IBM Plex Mono.
- Everything in section 1: the play surface and its geometry, judgement words, the results reveal, the teacher's voice,
  the lesson-plan brief, the CueCard, the drill card, the constellation, the live figures and the chord-tone colours.
- Physical and computed geometry (key sizes, the note lane, the constellation and Map canvases), which stays in pixels
  with a comment.
- Anything that has to be heard. The audit did not judge sound.

## 6. Dropped and merged

**Merged: 38.** The same cause reported on several screens became one system finding: dialog focus (7 reports into S16),
Bodoni budget (7 into S31), one brass action (9 into S27), live announcements (6 into S32), decorative motion and
staggers (7 into S13 and S14), reduced-motion leaks (4 into S12), developer words (5 into S40), Title Case (4 into S41),
the 1100 wrap (3 into S3), tabs in the route (3 into H7), destructive actions (2 into L2), selection and chips (3 into
S20), and smaller pairs.

**Dropped: 5.**
- *Search fields remove the outline with nothing in its place* (system, P1) and *the Welcome name field replaces the
  focus ring with a border tint* (P2): already fine. `app.css:539-544` sets `input:focus-visible` outside any `@layer`,
  and unlayered rules beat Tailwind's layered `outline-none`, so these fields show the standard 2px ring (this was the
  2026-11-03 fix in `05-product-audit.md`). The leftover classes are a consistency point, kept under S19.
- *The Engine lab lists tempos without units and runs chord strings together* (P3): polish on a developer page that
  decision 9 moves out of the player's view; not worth doing.
- *The progressed profile shows no theory progress* and *the screenshots do not cover the library's states* (P3 each):
  gaps in the audit harness, not in the interface; carried into section 5 as prerequisites.

Two audit recommendations were overruled rather than dropped, because they contradicted a decision: keeping some uppercase
eyebrows and field labels (decision 1 retires them all), and moving the streak numeral to Plex Mono (decision 3 keeps mono
to the play surface and number tables; it becomes Hanken with tabular figures).


## Status (2026-11-22)

The redesign is applied and checked: shared layer, then the screens. Lint (Biome and `ui:check`), typecheck, 1402 unit
tests, the build, and the layout, monkey and focus sweeps pass; 142 after screenshots are in `app/e2e/out/ui/after`
and eight before and after pairs are kept in `docs/img/ui/`.

- **Fixed:** the audit's system findings (tokens, shared components, sentence case, selection colours, Engine lab out of
  the sidebar), uppercase labels (26 to 0), arbitrary pixel classes (276 to 16), eyebrows (58 to 27), middle dots
  (53 to 28), mono (58 to 26), straight quotes (3 to 0), Deep Theory chapter titles in sentence case (the skill links in
  `practise.ts` follow them), the switch focus ring and an unhandled clipboard error in About.
- **Remains, and is enforced to only go down:** 16 pixel classes that are geometry or shadows (keyboard, note lane, canvas
  heights, tier and reward rings), 27 `Eyebrow` and `Panel eyebrow` uses (now a quiet sentence-case label, not capitals),
  28 middle dots that are short metadata, 26 `font-mono` on the play surface and result tables, 17 panels, and two inputs
  whose outline comes from the global `input:focus-visible` rule.
- **Not done:** each remaining panel and eyebrow has not been reviewed one by one against decision 4. The Skill tree
  map's node labels can overlap when nodes sit close together.
