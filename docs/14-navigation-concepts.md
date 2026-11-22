# Keyline: navigation without a sidebar (concepts)

Status: **built, 2026-11-22.** All three exist behind Settings, Navigation, under the names **Classic** (the sidebar, the
default), **Octave** (concept A with the studio, B) and **Compass** (concept C). Which one becomes the default is
undecided and waits for R1. Built screens are `docs/img/nav/built-*.png`; `app/e2e/nav.mjs` checks them.

Originally: exploration. Nothing was built and nothing decided. This belongs to R1 in `11-roadmap.md`
(the sidebar growing with the player), which is why the destinations below follow its merges (Progress, Achievements
and Key map become one Progress page). The mockups are real Today content from `app/e2e/out/ui/after` inside new
chrome, drawn with the design-system tokens. Images are in `docs/img/nav/`.

## What the sidebar costs today

- It shows 14 destinations on day one. R1 already says it should show three.
- It reads as a SaaS dashboard: a permanent column of labels beside a content area.
- It takes 232 px of width from the play-adjacent screens and the theory reader.

## The concepts

**A. The keys (recommended).** A floating dock along the bottom drawn as one octave of the instrument. The seven white
keys are the daily rooms (Today, Course, Practice, Theory, Your film, Orchestra, Progress); the five black keys are the
extras (Review, Skill tree, Mood codex, My music, Wardrobe). The current screen is the lit ivory key, the way a held key
looks in the play view. Settings, search and the keyboard status move to the top bar, with the wordmark. The dock hides
in the play view. `a-keys.png`, `a-reveal.png`.

The dock is also the reveal: day one draws two keys (Today, Course); keys are added as screens earn their place, with a
dashed ghost key for the next one. A player never sees a choice that does nothing yet.

**B. The studio (an overlay, not a replacement).** The wordmark opens a floor plan of rooms: lit where you are headed,
plain where you can go, dashed where you will go. It answers "what else is in here?" and shows what is coming. It is slow
for daily use, so it only works next to a fast control. `b-studio.png`.

**C. Four verbs.** A slim top bar: Today, Learn, Play, Create, You, each opening a sheet that explains its rooms in one
line. Familiar and safe; the least ownable. `c-verbs.png`.

## Recommendation

A for everyday movement, B as the "all rooms" view behind the wordmark (and the place to show locked rooms), and a
command palette (Ctrl K, "Jump to anything") for speed. C only if A tests badly.

## Risks to settle before building

- **Black keys carry icons only.** The label shows on hover and on focus, and always on the current key; the dock must be
  built from real links with `aria-label`s and a visible focus ring. Test whether players find Review and Wardrobe.
- **Width.** The full dock is about 610 px, so it fits at 1100 px. Check at the smallest supported window.
- **Counts and news** (3 due, 5 new colours) are neutral pills on the key, never brass, per decision 11.
- **Hiding the dock in the play view** needs one clear way out (the existing Leave button) and an Esc.
- **Keyboard shortcuts** (1 to 7 for the white keys) and Ctrl K are required, not optional.
- **MIDI.** Playing the real keyboard to navigate is delightful and dangerous: it could fire while the player is
  practising. Not recommended for the first version.
- The metaphor must not become decoration: if the keys do not make navigation faster or clearer than a plain bar in a
  test, use C.

## What was built

- `components/shell/`: `OctaveDock`, `StudioMap`, `CompassNav`, `TopBar`, `CommandPalette` and `nav.ts` (the shared list,
  the one-line blurbs and the layout of each kind). The shell in `app/AppShell.tsx` picks one by `navStyle` in the settings.
- Ctrl K (⌘K) opens the jump-to box in every kind; Alt+1 to Alt+7 play the white keys in Octave.
- Not built, because they belong to R1: keys and headings appearing as screens are earned, the ghost key, and Achievements
  folded into Progress. Until then every screen is present from day one in every kind.
- Octave's dock covers 12 screens; Achievements, Settings and Today's foyer are in the studio and the gear.
