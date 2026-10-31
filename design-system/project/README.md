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

### Colour
- Every screen sits on `stage-50`. Panels and cards use `stage-100`; raised or active surfaces `stage-200`; hover `stage-300`. The sidebar, the note lane and inset wells use the deepest `stage-0`.
- Text is `ink`; secondary text `ink-muted`; `ink-faint` only on `stage-0`/`stage-50` or for disabled text.
- `brass` is the one brand accent: the primary button, XP and level, the hit line, the active nav icon and chord roots. One brass action per view. Text on brass, and on every signal or note colour, is `on-brass`.
- `sky` is guidance: the next note to play, melody notes, focus rings, "Up next".
- Feedback: `success` (teal) for correct, `warning` for timing or velocity off, `danger` for wrong or missed. Success is teal so it stays apart from danger for red-green colour-blind players, and every feedback state also carries a word (`Judgement`) or icon.
- **Note roles** colour notes and keys wherever harmony is being taught: `note-root` (brass), `note-third` (rose), `note-fifth` (sage), `note-seventh` (lilac), `note-ext` and `note-melody` (sky). A role colour always comes with its degree label (R, 3, 5, 7, 9) printed on the note or key.
- Mastery tiers use `tier-bronze`, `tier-silver`, `tier-gold` and `tier-platinum`, always with the tier name beside them.
- Borders: `line` for panel edges, `line-soft` for internal dividers and beat lines, `line-control` for anything you can operate (inputs, switches, secondary buttons).

### Type
- **Bodoni Moda** (`display-*`) is the voice of the score: screen titles, chord names, level numerals, moods, rank titles and Cue scenes. The italic (`display-italic`) carries feeling: moods, judgement words, scene text. Use display type sparingly, at most two places per screen.
- **Hanken Grotesk** (`ui-*`) is the interface: body copy in `ui-body`, metadata `ui-body-sm`, panel and lesson titles `ui-heading`, uppercase eyebrows and stat labels `ui-label` (letter-spaced 0.08em).
- **IBM Plex Mono** (`data-*`) is measurement: timing, velocity, BPM, XP, Roman numerals, accuracy and note names on keys. Always tabular figures.

### Space, shape and depth
- 4px base. `space-4` inside compact cards, `space-5` inside panels and between them, `space-6` around screens.
- Radii: `radius-xs` for notes, keys and heatmap cells; `radius-sm` for controls; `radius-md` for panels and the play surface; `radius-lg` for dialogs and Cue cards; `radius-pill` for badges and tracks.
- Depth comes from surface steps, not shadows. `shadow-raised` only for dialogs, popovers and the HUD. Glows (`glow-brass`, `glow-success`, `glow-danger`) are reserved for musical moments: the hit line, a correct or wrong key while it sounds, a level-up.

### The play view
- The `PlaySurface` is the heart of the app: the `NoteLane` above, the `Keyboard` below, sharing one key layout and the player's real range (25 keys shows 25 keys).
- Notes fall onto the brass hit line. Black-key columns are shaded; every C column has a rule.
- Earlier passes show as dashed ghost notes so a 25-key player can layer bass, harmony and melody.
- The HUD across the top holds `ChordReadout` (left) and `Judgement` (right), fading into the lane.
- Wait mode is the default: the lane stops until the right keys are down.

### Motion
- Quick and physical: 80ms for key colour, 150ms for controls, 400 to 500ms ease-out for progress fills.
- One celebratory moment per result (stars landing, a level-up glow). No confetti, no bouncing.
- Respect `prefers-reduced-motion`: drop transitions, keep the falling notes but remove glows and pulses.

### Focus and accessibility
- Every interactive element shows a 2px solid `focus` ring with a 2px offset.
- Text pairs meet 4.5:1 on their named grounds; controls and focus rings meet 3:1.
- The whole app is operable from the computer keyboard as well as the MIDI keyboard.

## Theory chapters
- Keyline has a reading side as well as a playing side: the **Crash Course** (what you must know before the playing course) and **Deep Theory** (the full reference course). Both use the same reading layout.
- Set chapters in `Prose`: a 68-character column, `h1` in the display face, a display-italic lede, `h2` sections. Body text is 16/27, larger than interface text, because people read it for minutes at a time.
- Open every chapter with a `Callout` of kind `summary` ("Where we're going"), telling the student what they will be able to do by the end. Put a `keys` callout ("At the keyboard") after every concept that can be played, and an `orchestra` callout where there is a producer application.
- Diagrams are live `KeyboardFigure`s using the note-role colours, never static images of keyboards. They can be heard and played along with.
- Staff notation never appears. Rhythm and voice-leading figures use the piano-roll language of the `NoteLane`.
- Every chord symbol or numeral a beginner may not know is a `TheoryTerm` the first time it appears on any screen, chapters and play view alike.
- Chapters end with check questions (`QuizCard`), playable ones whenever the answer is a note or chord.

## Iconography
- Keyline's own stroke set (the `Icon` component): a 24px grid, 1.75 stroke, round caps and joins, drawn in `currentColor`. The set covers transport, practice, course and reward concepts; extend it in the same style.
- No emoji anywhere in the UI.
- The brand mark is two ivory keys and one ebony key standing on a brass line (`Mark`), shown with the italic Bodoni wordmark in the sidebar.

## Game system language
- XP and levels in brass. Ranks: Listener, Copyist, Arranger, Orchestrator, Composer, Maestro.
- Stars (one to three) reward accuracy per lesson; mastery tiers (bronze to platinum) track each skill over time.
- **Cues** are boss challenges styled as film moments (`CueCard`), always played in numbered passes.
- Streaks count days on which the daily goal ring filled. Streak freezes are earned.

## Using it in an app or on a Design canvas
- Namespace: `Keyline` (`window.Keyline`), React 18 components.
- Load, in this order: `tokens.css`, `components/bundle.css`, then `components/bundle.js`. Fonts (Bodoni Moda, Hanken Grotesk, IBM Plex Mono) come from Google Fonts through the `@import` at the top of `bundle.css`.
- Give the page `background: var(--stage-50)` and `color: var(--ink)`; `bundle.css` already sets this on `html` and `body`.
