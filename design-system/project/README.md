Keyline teaches producers to play a MIDI keyboard well enough to perform chords, voicings and melodies into their sample libraries. The interface should feel like a scoring stage at night: dark, quiet and precise, with warm brass light where something matters. It is a professional tool that happens to be a game, never a toy.

## Content fundamentals

- **Write like a teacher, never like a summary.** Teaching text (lessons, theory chapters, callouts, hints, quiz explanations) is a teacher talking to one student: full sentences, the reason behind each idea, what to do with the hands and what to listen for. Use "you" and "we".
  - Not this: "Three notes: root, third, fifth. Two stacked thirds, giving exactly four triads."
  - This: "If you have ever pressed three white keys with a gap between each one, you have already played a triad. In this chapter we will find out why that little shape sits underneath almost every chord you use, and why there are only four kinds of it."
  - Interface labels stay short (buttons, badges, stats). The teacher voice is for anything the student reads to learn.

- **Speak producer, not pianist.** Say *pass*, *take*, *voicing*, *register*, *layer*, *cue*. Avoid *recital*, *piece*, *sight-read*. "Record the bass pass first", not "Play the left-hand part".
- **Second person, present tense, sentence case.** "Play the ii chord in E♭ major." Buttons are verbs: "Start lesson", "Loop section", "Score this cue".
- **Accuracy first, always.** Praise clean playing over fast playing. "Clean pass: no wrong notes." Never "Faster!".
- **Name sounds with images.** Moods are short phrases a composer would use: "Epic lift, the trailer chord", "Hopeful, lifting, unresolved". Never "happy chord".
- **Proper music typography.** Use ♯ and ♭ in copy (F♯, B♭), ° for diminished (vii°), Roman numerals in upper case for major and lower case for minor (I, ii, ♭VI). Note names in data contexts follow the user's octave setting (C3 = MIDI 60 by default, matching most DAWs).
- **Plain errors that say how to fix them.** "No keyboard found. Plug it in, then press any key." No apologies, no exclamation marks, no emoji.

## Visual foundations

The memorable thing in Keyline is the instrument itself: the note lane, the keyboard and the brass hit line, with Bodoni titles as the score's voice. That is where boldness goes. Everything around it is quieter: type and space carry the hierarchy, not boxes and labels. The decisions behind this section are recorded in `.claude/skills/keyline-ui/references/decisions.md`; where the two ever disagree, that file wins.

### Colour
- Every screen sits on `stage-50`. Cards use `stage-100`; raised surfaces `stage-200`; hover `stage-300`. The sidebar, the note lane and inset wells use the deepest `stage-0`.
- Text is `ink`; secondary text `ink-muted`; `ink-faint` only on `stage-0`/`stage-50` or for disabled text.
- `brass` is the one brand accent: the primary action, XP and level, stars, the hit line, the active nav icon and chord roots. **One brass action per view**: when two actions compete, the one that serves the screen's job keeps brass and the other becomes secondary or moves into a menu. Brass never marks selection or completion. Text on brass, and on every signal or note colour, is `on-brass`.
- `sky` is guidance, "go here": the next note to play, melody notes, focus rings, links, theory terms, "Up next". Sky never marks selection either.
- **Selected and current are neutral**: the `selected` surface (`stage-300`) with a `selected-line` border (`ink`; `line-control` on large cards), plus `aria-pressed` or `aria-current`. It is defined once, in the shared choice, chip and segmented controls and in `Panel`.
- Feedback: `success` (teal) for correct and for completion, `warning` for timing or velocity off, `danger` for wrong, missed or destructive. Success is teal so it stays apart from danger for red-green colour-blind players, and every feedback state also carries a word (`Judgement`) or icon. Feedback colours mean feedback only: difficulty, keyboard size and other neutral facts are written in ink.
- **Note roles** colour notes and keys wherever harmony is being taught: `note-root` (brass), `note-third` (rose), `note-fifth` (sage), `note-seventh` (lilac), `note-ext` and `note-melody` (sky). A role colour always comes with its degree label (R, 3, 5, 7, 9) printed on the note or key, and role colours are not borrowed for anything else.
- Mastery tiers use `tier-bronze`, `tier-silver`, `tier-gold` and `tier-platinum`, always with the tier name beside them.
- Borders: `line` for card edges, `line-soft` for dividers between sections and rows and for beat lines, `line-control` for anything you can operate (inputs, switches, secondary buttons).

### Type
- **Bodoni Moda** (`display-*`) is the voice of the score. Each screen gets **the page title plus one musical moment**: a mood, a judgement, a Cue scene, the level numeral, the play view's chord readout. The sidebar wordmark is the brand mark and does not count. `display-page` (40/46) sets page titles and the chapter h1, `display-section` (26/32) the h2 in reading text, `display-italic` carries feeling (moods, judgement words, scene text), never emphasis. Card, row, prompt, figure and pager titles are Hanken (`ui-heading`).
- **Hanken Grotesk** (`ui-*`) is the interface: `ui-title` for dialog titles, `ui-heading-lg` and `ui-heading` for section, card and row titles, `ui-body-lg` for intros and notices, `ui-body` for body copy, `ui-body-sm` for metadata, `ui-caption` for small buttons, chips and counters, `ui-label` for stat and field labels. Weights 500 and 600 carry hierarchy; there is no bold.
- **No eyebrows.** No uppercase, letter-spaced labels anywhere: not above panels, not in chips or badges, not in the sidebar groups, not as date lines. A section that needs a name gets a sentence-case `ui-heading`; a label that repeats its heading is deleted. Chips and badges read in sentence case ("14 min", "C major"). Capitals stay only for abbreviations written that way (MIDI, BPM, XP).
- **IBM Plex Mono** (`data-*`) lives in the play surface and in number tables: live readouts and measurements the player compares (timing, BPM, velocity, accuracy, step and wrong-note counters, key names on the keyboard, results statistics). Everywhere else (mission numbers, XP lines, dates, progress fractions, Roman numerals and chord symbols in text) numbers are Hanken with tabular figures (`figure`, or `tabular-nums`).
- **Chord symbols and numerals** outside the play surface are Hanken with tabular figures. A chord symbol that is a `TheoryTerm` is marked like a link: sky, dotted underline. Bodoni chord names only as a display moment (the glossary detail heading, the play view's chord readout).
- **Sharps and flats** (♯ ♮ ♭) come from Keyline Accidentals, a three-glyph subset of Noto Sans Symbols listed first in every family, because none of the three faces has them.
- Headings balance (`text-wrap: balance`); numbers in columns, counters and timers use tabular figures.

### Words on the interface
- Sentence case everywhere, including page names ("Skill tree", "Your film", "Mood codex", on the "Key map" pattern) and achievement names. The course names Crash Course and Deep Theory keep their capitals, and titles of works keep their own: Cue and reel titles and the player's film titles.
- **Middle dots only for short metadata about one object**: at most three short facts, muted, on one line ("2.4 · 14 min"). Never in headings, never to join a fact to its explanation ("5 min · helps with…" becomes a sentence or two elements).
- No "→" after button text; the verb is enough.

### Space, shape and depth
- 4px base: `space-1` to `space-8` are 4, 8, 12, 16, 24, 32, 48 and 64px. Half steps belong only inside compact controls. Named spacing: `space-card` (16) inside compact cards and rows, `space-panel` (24) inside panels and dialogs, `space-section` (32) between page sections, `space-gutter` (32) at the sides of every page.
- Layout widths: `width-page` (1240) for the page frame, `width-wide` (1360) for grids of objects, `width-reading` (720) for reading columns, `width-measure` (68ch) for reading text, `width-dialog` (560), `width-popover` (400), `width-toast` (340), `width-rail` (240) for the side column of a two-column page, `width-sidebar` (232). Pixel values outside the tokens are only for geometry that is computed or physical (key sizes, the note lane, canvases, the Map of ideas), with a comment.
- **A box means one object.** A bordered card is used only for (a) one thing the player acts on as a whole (the next mission, a reel, an instrument, a look, a Cue), (b) an inset well (the play surface, a keyboard figure, a preview), or (c) a dialog or popover. Page sections sit on the stage with a heading and space between them, with a `line-soft` divider only where two sections would otherwise run together. Lists (missions, Acts, quests, achievements, settings rows) are rows separated by dividers, not a card per row.
- Each screen has at most one emphasised card, the thing to do here: `surface-lit` with a `line-lit` border.
- Radii by role: `radius-xs` for keys, notes, cells and inline code; `radius-sm` for controls; `radius-md` for cards, popovers and the play surface; `radius-lg` for dialogs and Cue cards; `radius-pill` for badges, chips and tracks.
- Depth comes from surface steps, not shadows. `shadow-raised` only for dialogs, popovers and the HUD. `shadow-ring-control` draws an open ring on a mark such as an available lesson node. Glows (`glow-brass`, `glow-success`, `glow-danger`) are reserved for musical moments: the hit line, a correct or wrong key while it sounds, a level-up. Never on hover, never on a static mark.
- Layers, lowest first: inside a component `z-behind`, `z-raised`, `z-lifted`, `z-line`, `z-hud`; across the window `z-sticky`, `z-popover`, `z-overlay`, `z-scene`, `z-dialog`, `z-toast`. No other z-index values.

### The play view
- The `PlaySurface` is the heart of the app: the `NoteLane` above, the `Keyboard` below, sharing one key layout and the player's real range (25 keys shows 25 keys).
- Notes fall onto the brass hit line. Black-key columns are shaded; every C column has a rule.
- Earlier passes show as dashed ghost notes so a 25-key player can layer bass, harmony and melody.
- The HUD across the top holds `ChordReadout` (left) and `Judgement` (right), fading into the lane.
- Wait mode is the default: the lane stops until the right keys are down.

### Motion
- Nothing animates without a reason. Motion answers the player's actions or marks a musical moment; entrances on every card, hover lifts on things that are not links and decorative loops do not exist. The only loop is something live (a sound playing, loading, recording).
- Quick and physical: `duration-fast` (80ms) for key colour and press feedback, `duration-control` (150ms) for controls, `duration-enter` (240ms) for something that appears because of an action, `duration-fill` (480ms, `ease-out`) for progress fills.
- One orchestrated moment per screen at most: the results reveal (stars landing, a level-up glow). No confetti, no bouncing.
- Three motion levels, chosen in Settings and lowered by the system's reduced-motion preference: **Full**; **Reduced** keeps the falling notes but swaps movement for a quick fade (`duration-fade`, 120ms), and drops glows, pulses and smooth scrolling; **Minimal** shows every end state at once.

### Focus and accessibility
- Every interactive element shows a 2px solid `focus` ring with a 2px offset.
- Text pairs meet 4.5:1 on their named grounds; controls and focus rings meet 3:1.
- The whole app is operable from the computer keyboard as well as the MIDI keyboard.

## Theory chapters
- Keyline has a reading side as well as a playing side: the **Crash Course** (what you must know before the playing course) and **Deep Theory** (the full reference course). Both use the same reading layout.
- Set chapters in `Prose`: a 68-character column (`width-measure`), `h1` in `display-page`, a display-italic lede (`prose-lede`), `h2` sections in `display-section`, `h3` in `ui-heading-lg`. Body text (`prose`) is 16/27, larger than interface text, because people read it for minutes at a time. Lists keep their bullets and numbers; table headings are sentence case.
- Open every chapter with a `Callout` of kind `summary` ("Where we're going"), telling the student what they will be able to do by the end. Put a `keys` callout ("At the keyboard") after every concept that can be played, and an `orchestra` callout where there is a producer application.
- Diagrams are live `KeyboardFigure`s using the note-role colours, never static images of keyboards. They can be heard and played along with.
- Staff notation never appears. Rhythm and voice-leading figures use the piano-roll language of the `NoteLane`.
- Every chord symbol or numeral a beginner may not know is a `TheoryTerm` the first time it appears on any screen, chapters and play view alike.
- Chapters end with check questions (`QuizCard`), playable ones whenever the answer is a note or chord.

## Iconography
- Keyline's own stroke set (the `Icon` component): a 24px grid, 1.75 stroke, round caps and joins, drawn in `currentColor`. The set covers transport, practice, course and reward concepts; extend it in the same style.
- No emoji anywhere in the UI.
- The brand mark is two ivory keys and one ebony key standing on a brass line (`Mark`), shown with the italic Bodoni wordmark in the sidebar. The wordmark is part of the mark, not one of the screen's Bodoni uses.

## Game system language
- XP and levels in brass. Ranks: Listener, Copyist, Arranger, Orchestrator, Composer, Maestro.
- Stars (one to three) reward accuracy per lesson; mastery tiers (bronze to platinum) track each skill over time.
- **Cues** are boss challenges styled as film moments (`CueCard`), always played in numbered passes.
- Streaks count days on which the daily goal ring filled. Streak freezes are earned.

## Using it in an app or on a Design canvas
- Namespace: `Keyline` (`window.Keyline`), React 18 components.
- Load, in this order: `tokens.css`, `components/bundle.css`, then `components/bundle.js`. `tokens.json` is the source for `tokens.css` and for the app's Tailwind theme (`app/src/renderer/src/styles/app.css`, where the same tokens carry Tailwind's names: `text-caption`, `max-w-page`, `z-dialog`, `duration-control`); `app/scripts/design-tokens.test.mjs` checks that they agree. Fonts (Bodoni Moda, Hanken Grotesk, IBM Plex Mono) come from Google Fonts through the `@import` at the top of `bundle.css`.
- Give the page `background: var(--stage-50)` and `color: var(--ink)`; `bundle.css` already sets this on `html` and `body`.
