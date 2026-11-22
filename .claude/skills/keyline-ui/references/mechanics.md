# Mechanics: rules a reviewer can check line by line

Adapted from Vercel's Web Interface Guidelines (`vercel-labs/web-interface-guidelines`, `command.md`, MIT; copied and
edited 2026-11-19, see `../NOTICE.md`) for a desktop Electron app with a router but no server. Web-only rules (hydration,
safe areas, touch, `Accept-Language`, image CDNs, URL query state for sharing) are dropped. Where a rule conflicted with
Keyline's writing style, Keyline wins (sentence case, not Title Case).

Report findings as `file:line - problem → fix`, grouped by file, no preamble.

## Accessibility

- Icon-only buttons have `aria-label`; decorative icons have `aria-hidden="true"`.
- Form controls have a `<label>` or `aria-label`; labels are clickable (`htmlFor` or wrapping).
- `<button>` for actions, `<Link>` for navigation; no `<div onClick>` or `<span onClick>`.
- Headings are hierarchical, one `h1` per page.
- Async updates (toasts, judgements, validation) announce through `aria-live="polite"`.
- Semantic HTML before ARIA.
- Everything the MIDI keyboard can do in a menu or dialog can also be done from the computer keyboard.

## Focus

- Every interactive element shows the 2px `focus` ring at 2px offset, through `:focus-visible`.
- Never `outline-none` without a `focus-visible` replacement.
- Compound controls group focus with `:focus-within`.
- Dialogs trap focus, return it to the opener on close, and close on Escape.
- Sticky headers and overlays never cover the focused element.

## Forms and inputs

- Correct `type` and `inputMode`; `spellCheck={false}` on codes, chord symbols and names of things.
- Never block paste.
- Checkbox and radio: label and control share one hit target.
- Errors inline next to the field; focus the first error on submit.
- Placeholders show an example and end with `…`.
- Warn before leaving with unsaved changes (the play view already does this for sessions).

## Motion

- Honour `prefers-reduced-motion` and Keyline's own motion setting (Full, Reduced, Minimal).
- Animate `transform` and `opacity` only; never `transition: all`, list the properties.
- Set `transform-origin` deliberately; SVG transforms on a `<g>` with `transform-box: fill-box`.
- Animations can be interrupted by input.
- Decorative loops stop under reduced motion; anything moving for more than 5 seconds can be paused.

## Typography

- `…` not `...`; curly quotes `“ ”` and `’`.
- Non-breaking spaces between a number and its unit (`120&nbsp;BPM`, `30&nbsp;min`) and in shortcuts.
- Loading text ends with `…` ("Loading sounds…").
- `tabular-nums` for numbers in columns, counters, timers and live readouts.
- `text-wrap: balance` on headings.
- Music typography: ♯ and ♭, not # and b; ° for diminished; numerals in the right case (I, ii, ♭VI).

## Content handling

- Text containers survive long content: `truncate`, `line-clamp-*` or `break-words`.
- Flex children that hold text get `min-w-0`.
- Empty strings and arrays render an empty state, never a broken layout.
- Player-made content (film titles, preset names) is tested short, average and very long.

## Navigation and state

- Links are `<Link>`, so they can be focused and activated from the keyboard.
- Tabs and filters that a player would expect to come back to are in the route (`?tab=keys`), not only in component state.
- Destructive actions confirm or offer undo; never immediate.

## Performance (the play view runs at 60 fps)

- Lists over about 50 items are virtualised or use `content-visibility: auto`.
- No layout reads (`getBoundingClientRect`, `offsetHeight`) during render; batch reads and writes.
- Controlled inputs are cheap per keystroke.
- Fonts are bundled locally (they are) and preloaded where they are needed first.

## Theming

- `color-scheme: dark` on `<html>` (fixes scrollbars and native controls).
- Native `<select>` and inputs get explicit background and text colours.

## Hover and interaction states

- Anything operable has hover, active (pressed) and focus states; each is more prominent than rest.
- Nothing that is not operable changes on hover.

## Anti-patterns to flag

`transition: all` · `outline-none` without replacement · click handlers on `div` or `span` · icon buttons without
`aria-label` · inputs without labels · `onPaste` with `preventDefault` · hard-coded date or number formats (use `Intl`) ·
`autoFocus` without a reason · large `.map()` lists without virtualisation.
