# UI decisions

Decisions every UI change must respect. **Open** items are frozen: add no new instances and remove none piecemeal until
they are decided. The UI audit (`.claude/workflows/ui-audit.js`) proposes an answer for each open item with evidence; the
product owner decides; the decision is recorded here with its date.

## Decided

- **Brand foundations stay:** cinematic dark stage colours, brass as the one accent, Bodoni Moda for the score's voice (at
  most twice per screen), Hanken Grotesk for the interface, IBM Plex Mono for measurement. (Design system, 2026-10-31.)
- **Bodoni optical size is pinned** with `font-optical-sizing: none`, so hairlines survive on dark. (v0.3, 2026-11-04.)
- **Sentence case everywhere**, British spelling, teacher's voice. (`06-writing-style.md`.)
- **No emoji in the interface.** (Design system.)

## Decided in the 2026-11-19 redesign

Taken by the design lead (delegated by the product owner) under Anthropic's frontend-design guidance, after looking at
the before screenshots in `app/e2e/out/ui/before`.

**Direction.** The memorable thing in Keyline is the instrument itself: the note lane, the keyboard and the brass hit
line, with Bodoni titles as the score's voice. That is where boldness goes. Everything around it gets quieter: type and
space carry the hierarchy, not boxes and labels. Brand foundations (above) do not change.

1. **Eyebrow labels are retired.** No uppercase, letter-spaced labels anywhere: not above panels, not in chips, not in
   the sidebar groups, not as date lines. A section that needs a name gets a sentence-case heading (Hanken, `ui-heading`
   weight 600); a label that repeats its heading is deleted. Chips read in sentence case ("14 min", "C major").
   Uppercase stays only for abbreviations that are written that way (MIDI, BPM, XP).
2. **Middle dots only for short metadata about one object:** at most three short facts, muted, on one line ("2.4 ·
   14 min"). Never in headings, never to join a fact to an explanation ("5 min · helps with…" becomes a sentence or two
   elements), never more than three items.
3. **Monospace lives in the play surface and in number tables.** Plex Mono stays for live readouts and measurements the
   player compares: timing, BPM, velocity, accuracy, step and wrong-note counters, key names on the keyboard, results
   statistics. Everywhere else (mission numbers, XP lines, dates, progress fractions, Roman numerals in text, prose)
   use Hanken with tabular figures.
4. **A box means one object.** A bounded panel is used only for (a) one thing the player acts on as a whole (the next
   mission, a reel, an instrument, a look, a Cue), (b) an inset well (the play surface, a keyboard figure, a preview), or
   (c) a dialog or popover. Page sections sit on the stage with a heading and space between them, with a `line-soft`
   divider only where two sections would otherwise run together. Lists (missions, Acts, quests, achievements, settings
   rows) are rows separated by dividers, not a card per row. Each screen has at most one emphasised card. Radii follow the
   role scale, not one radius everywhere.
5. **Pixel values become tokens.** Add the missing steps to the spacing and type scales (and named sizes for recurring
   layout widths), then replace arbitrary pixel classes with them. The only accepted exceptions are geometry that is
   computed or physical: key widths and heights, the note lane, canvases, the Map of ideas, with a short comment.

Also decided:

6. **One brass action per view**, as the system always said; competing primary actions become secondary or move into
   a menu. On Today the next mission is the primary object and nothing above it competes (a reward ready to collect is
   secondary).
7. **Motion:** nothing animates without a reason. Entrances on every card and hover lifts on non-links go; motion that
   answers the player and the musical moments in the play view stay.

8. **The sidebar wordmark is the brand mark, not a Bodoni use.** Each screen's Bodoni budget is the page title plus one
   musical moment (a mood, a judgement, a Cue scene, the level numeral).
9. **Engine lab leaves the player's sidebar now.** `/lab` moves into the development-only Developer group, and the two
   developer pages get distinct names ("Film listening lab", "Exercise lab"). The rest of the navigation waits for R1.
10. **Capitals.** Page names are sentence case on the "Key map" pattern ("Skill tree", "Your film", "Mood codex"). The
    course names Crash Course and Deep Theory keep their capitals. Titles of works keep their own capitals: Cue and reel
    titles and the player's film titles. Everything else is sentence case, including Deep Theory chapter and part titles
    (normalised at build time with a proper-noun allow-list) and achievement names.
11. **Selected and current are neutral:** a `stage-300` surface with an `ink` or `line-control` border, plus
    `aria-pressed` or `aria-current`, defined once in the shared choice and chip components and in `Panel`. Sky means
    guidance ("go here"); brass is never selection.
12. **Chord symbols and numerals outside the play surface** are Hanken with tabular figures. A chord symbol that is a
    `TheoryTerm` is marked like a link (sky, dotted underline). Bodoni chord names only as a display moment (the glossary
    detail heading, the play view's chord readout). Mono only on the play surface and in result tables.

## Decided on 2026-11-22: three kinds of navigation

13. **Navigation is the player's choice**, in Settings, Navigation: **Classic** (the sidebar, the default), **Octave**
    (a dock of one octave of keys along the bottom, with the studio map behind the wordmark) and **Compass** (Learn,
    Practice, Create and You along the top). Ctrl K (⌘K on a Mac) jumps to any screen in all three. In Octave the current
    key is the lit ivory key, the one place where "current" is not the neutral `selected` surface, because the dock is
    drawn as the instrument; counts stay neutral pills. The play view has no shell, so no navigation shows while playing.
    The concepts and the reasoning are in `docs/14-navigation-concepts.md`. Which one becomes the default waits for the
    progressive reveal (R1).

## Open

None.
