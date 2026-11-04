# End-to-end sweeps

Scripts that drive the built app (`pnpm build` first) with Playwright's Electron support and a throw-away profile.

- `node e2e/sweep.mjs layout` checks every screen at 1100, 1440 and 1920 px wide for console errors, horizontal scrolling,
  clipped text, text spilling out of its card, overlapping controls and low contrast, and writes `layout.json`.
- `node e2e/sweep.mjs monkey` clicks every safe control on every screen and records any error or crash screen.
- `node e2e/skins.mjs` opens the Wardrobe, tries every look on the preview and saves a screenshot of each, to be looked at by eye
  (the automatic contrast checks live in `src/renderer/src/content/skins.test.ts`).
- `node e2e/canvas.mjs` opens the Map of ideas full canvas, pinches, scrolls, searches and follows a link, saving screenshots and
  printing the view box after each gesture.
- `node e2e/loudness.mjs` plays every instrument the engine writes for through the app's own sampler, measures how loud each
  seems (A-weighted) and prints the table for `content/instruments/mix.ts`; run it after changing any instrument's gain or
  samples. It also writes the per-lane numbers for one film to `$KEYLINE_E2E_OUT/filmlanes.json`.
- `node e2e/focus.mjs` tabs through screens and reports controls with no visible focus ring.

Set `KEYLINE_PLAYWRIGHT` to the folder holding `node_modules/playwright` (Playwright is not a project dependency) and
`KEYLINE_E2E_OUT` to where results go (default `/tmp`). Two known false alarms: the key-name labels on white keys read as low
contrast because the keys use a gradient, and the glossary's scrolled-out rows count as overlapping the A–Z buttons.
