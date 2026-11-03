# Keyline: Product Audit

Date: 2026-11-03. Build: `e85416d` plus the play-view changes (installed AppImage 0.1.0).
Method: every route driven in the real app (Electron, fresh profile and a well-progressed one, 1440×900, 1440×2300 and
1100×720), screenshots read, console errors and accessibility/layout checks run on each screen, and the code read for logic
gaps. Nothing here has been fixed yet. Severity is from a product owner's view: **P1** will hurt a real user or a release,
**P2** is friction or inconsistency, **P3** is polish.

## Status (2026-11-03)

**All five P1s are fixed and checked in the running app.**

1. *Error boundary:* a route-level error screen and a root boundary (`components/shell/ErrorScreen.tsx`): what went wrong in
   plain words, "Back to Today" (through the router), "Try again" and "Copy details" (version, screen, time, stack). A
   film whose saved choices are damaged is now shown as such, with a delete button, instead of crashing the page.
2. *Audio failures:* the engine keeps the previous instrument or falls back to the piano, and an alert in the play view and
   the app shell names the instrument that failed with a "Try again" (`AudioNotice`).
3. *Leaving a session:* Leave and Escape ask "Leave this session?" once anything has been played; Escape closes an open
   dialog first and skips the timing check instead of leaving.
4. *Data split:* the settings are mirrored into the database (`meta`), included in backups, applied on restore, and used to
   recover a lost browser profile. Reset settings keeps what was bought for the Studio.
5. *About:* Settings → About shows the version, the data folder and log file with buttons to open them, the licence files
   (now shipped with the app) and the sound credits with their licences. The main process writes errors (its own and the
   interface's) to `keyline.log` in the data folder.

**All P2 items (6 to 16) are fixed too** (2026-11-03):
6. The loop-back MIDI port is no longer offered as an input; with nothing plugged in the menu reads "No keyboard found".
7. The empty play screen no longer mentions a developer tool, and the `/dev/*` pages exist only in a development build.
8. When a chapter blocks the mission, "Read chapter N" is the primary button and "Open mission" steps back.
9. A Cue that needs several missions says "Needs the other N missions in this section first. Next: …"; the Act exam button
   is now "Test out of Act N" with a tooltip saying what it does.
10. The first welcome screen has "Skip set-up", which goes straight to Today.
11. Note names follow the existing Key labels setting (default now "All notes"; profiles still on the old default are moved
    on) on the play view, Today and Practice previews, Settings "Try it" and the measuring screen.
12. Layout: Review and the mission page are left-aligned like the rest; the My music cards no longer overflow and the drop
    zone fills its cell; Today's four cards sit in one row. (The Settings column is left at its reading width.)
13. "Open the map" on Today opens the Key map tab.
14. The metronome button is always shown (disabled outside Tempo mode, with a tooltip) and its on/off choice is remembered.
15. The backing under "Play the theme" now sounds on the film's own instruments at the levels it was composed at (instruments
    are loaded before the first note); the reel tag on a generated film reads "mood · role".
16. Fixed with #4.

**P3 is done as well** (2026-11-03): percentages are whole numbers; a streak of zero reads "no streak yet · best 5"; switch rows
and the lone small text links have a proper hit area (inline chord terms inside sentences are left as they are); the
Theory intro no longer assumes a keyboard, and its live figures can be played by clicking the keys when none is
connected; About says plainly that Keyline does not check for updates and that installing over it keeps your data; and
the spelling and voice rules are written down in `docs/06-writing-style.md`.

## Second pass (2026-11-03)

A systematic pass over everything except sound, with a repeatable harness now in `app/e2e/`:
- **Layout, 24 screens × 3 window sizes (1100, 1440, 1920 px):** no console errors, no horizontal scrolling, no text spilling out
  of its card, no broken images, no overlapping controls (apart from the two known false alarms listed in `e2e/README.md`).
- **Click-through:** about 430 clicks across every screen, skipping destructive ones: no error, no crash screen.
- **Contrast:** the dim grey text (`--color-ink-faint`) was a hair under the 4.5:1 threshold and is lightened; nothing else fails.
- **Keyboard:** every screen can be tabbed through; text fields now show a clear focus ring (they relied on a border change).
- **Fixed in this pass:** the glossary's long entry names ("7♭9, 7♯9, 7♯5, 7♭5") no longer wrap over three lines; the Mood Codex
  keyboards line up across a row; two lint warnings and a leftover `as never` cast in the composer are gone.
- **Not covered:** anything that has to be heard; Windows and macOS; a real MIDI keyboard; the play view mid-exercise and the
  results sequence under real play (checked earlier by hand, not by the harness); and screens in states I did not seed
  (for example a full 24-key map, or a failed audio load).

## What is solid

- **No console errors or warnings on any of the 23 routes**, on either profile.
- **No unnamed buttons and no unlabelled inputs** anywhere; no horizontal scrolling at 1100 px wide.
- The empty states (no session, no results, nothing due, no library) all say what to do next.
- Destructive actions (reset progress, reset settings, restore) ask first.
- The first-run flow now reaches a played tune before any set-up, and works without a keyboard.

## P1: fix before this goes to other people

| # | Finding | Evidence | Suggested fix |
|---|---|---|---|
| 1 | **No error boundary.** One exception in any screen (a bad saved film, a corrupt piece, a sample that fails to decode) blanks the whole window with no message and no way back. | `grep` finds no `errorComponent`, `ErrorBoundary` or `onCatch` in the router or shell. | A route-level error screen with "Back to Today" and "Copy details", plus a root fallback. Half a day. |
| 2 | **Audio failures are silent in the play view.** If an instrument fails to load, the player just hears nothing while the lane runs. The error is only shown in Settings → Sound. | `useAudio.error` is read only in `pages/Settings.tsx`. | Show a banner in the play view (and fall back to the piano) when `useAudio.error` is set. |
| 3 | **One keypress abandons a session.** Escape leaves the play view at once, and a half-played Cue or exercise is lost with no confirmation. It also leaves from the "Connect your keyboard" and timing overlays. | `PlayView.tsx` global `keydown` → `navigate(returnTo)`. | Confirm when any exercise has been started ("Leave this session? Your progress in it won't be saved"), and let Escape close an overlay first. |
| 4 | **Player data is split across two stores and only one is backed up.** Progress is in SQLite and is backed up; but name, level, keyboard measurement, instrument, Middle-C naming, timing offset and **Studio purchases** are in `localStorage` and are not. After a restore or reinstall the credit earned comes back but what was bought does not (the balance shows as unspent, so rooms can be bought twice), and Reset settings refunds every purchase. | `exportAll()` covers only the DB tables; `studio.owned` is in `stores/settings.ts`. | Move purchases (and ideally all settings) into the database and include them in the backup; or derive `owned` from a table. |
| 5 | **Licence attribution is hard to find.** The choir is CC BY 4.0, which requires credit in a reasonable place. Credits exist only at the bottom of the Orchestra page; there is no About screen, no version number anywhere, and no link to the licence texts. | No "About" or "version" in any page; credits only in `Orchestra.tsx`. | Settings → About: version, credits, licence copies (already in `resources/licences/`), data folder, "Show log". |

## P2: friction and inconsistency

| # | Finding | Evidence | Suggested fix |
|---|---|---|---|
| 6 | **Settings contradicts itself with no keyboard:** "No keyboard found" above a MIDI input menu showing "Midi Through Port-0". The loop-back port is filtered from auto-selection but still listed. | Settings screenshot; `device.inputs.map` is unfiltered. | Hide loop-back ports from the list (keep them behind the developer flag). |
| 7 | **The empty play screen names a developer tool:** "…or open an exercise from the Engine lab." Users have no Engine lab. The dev routes also exist at their URLs in production builds. | `PlayView.tsx:181`; `/dev/*` routes are always registered. | Reword; register the dev routes only in development. |
| 8 | **Today's "Up next" card has four competing actions** ("I already know chapter 9", "Read chapter 9", "See the course", "Open mission") and the primary button is "Open mission" even when the chapter is what blocks it. | Today screenshot. | When a chapter blocks the mission, make "Read chapter N" primary and demote the rest into one menu. |
| 9 | **The Cue's lock reason is misleading.** "The Long Road Home: Unlocks after 2.4" suggests one mission, but a Cue needs every other mission in the Act. "Take the Act 2 exam" is offered at 3 of 11 complete. | `whatIsMissing` returns the first missing mission; Course screenshot. | "Needs the other 10 missions in this Act (7 left)"; show the exam only when the Act is nearly done, or explain that it is a test-out. |
| 10 | **A new user cannot leave the welcome.** Every route redirects to it until it is finished, and there is no "Skip set-up" on the first step. | Fresh-profile run: all 19 routes land on `#/welcome`. | A visible "Skip for now" that marks the welcome done. |
| 11 | **Keyboard diagrams are inconsistent.** The play view now prints every note name; the preview keyboards on Today, Practice, Settings ("Try it") and the measuring screen still show only C or the chord degree. | Screenshots. | Use the same `names` option in the diagrams, at least in Settings and the measuring screen. |
| 12 | **Layout holes and misalignments.** Today: "Daily tasks" sits alone and leaves a gap beside it. My music: the right panel extends about 10 px past the content width and a large gap sits under the upload card. Review and the mission page are offset and centred differently from the other pages (title at x = 376 vs 272). Settings: the content column is narrower than its header. | Screenshots; the automated check flags 5 small targets on My music and 2 on Practice. | One shared page container width and alignment; fix the My music grid. |
| 13 | **"Open the map" on Today lands on Missions, not the Key map tab.** | `Link to="/course"` with no tab. | Pass the tab in the route. |
| 14 | **The metronome toggle only exists in Tempo mode**, so in Wait mode a player looking for it finds nothing, and its state is not remembered between sessions. | `PlayView.tsx` header. | Show it (disabled with a tooltip) in Wait mode, or remember the choice. |
| 15 | **Generated films:** the backing under "Play the theme" sounds on the player's own instrument at a fixed level, not the film's instruments; the reel tag reads "REEL 1 · WONDER" on the campaign film (a mood) but "REEL 1 · INTRO" on a generated one (a role). | Film page; `themeSession`. | Render the backing with the lane instruments; use one wording. |
| 16 | **The Studio can be re-bought** (see #4) and its credit is shown as "6 credit to spend" before any purchase is saved, so the number can change after a restore. | `studio.ts` derives credit from progress. | Fixed by #4. |

## P3: polish

- Accuracy shows "100.0%" (one decimal on a percentage that is almost always whole); "0 days in a row · best 5" reads oddly right after a good week.
- Icon-only buttons below 24 px on Practice and My music; no tooltips on several.
- The Theory intro tells readers to "keep your keyboard switched on" with no keyboard connected and no way to use the on-screen keys for the live figures.
- "Practise" (verb) and "Practice" (noun) are used consistently in British style; say so in the style guide so it stays that way.
- The 208 MB AppImage has no update path, and nothing tells a user where their data lives.

## Not verified (needs a person)

- **Everything that must be heard:** the generated Fantasy films, the real celesta and choir, the Studio reverb, the vibrato, the octave auto-shift and the UI sounds.
- Windows and macOS builds (only Linux was run).
- Behaviour with a real MIDI keyboard on another machine (this machine only had the virtual port).
- Long sessions: memory use of the sampler with many instruments loaded, and recovery after the computer sleeps.

## Process gaps

- **No automated UI or end-to-end tests in the repo.** The Playwright scripts used to check each feature live in a scratch folder. Move them into `app/e2e/` and run them in CI; they would have caught the Midi Through regression.
- **No crash or log file** the player can send (see #5).
- The plan documents describe v0.2 as built but there is no release checklist (version bump, licence check, installer smoke test).

## Suggested order

1. #1, #2, #3 (robustness and data loss), then #4 and #5 (data and licence).
2. #6 to #10 (the first-run and navigation friction a new user hits).
3. #11 to #16, then the P3 list, then an ear-testing pass on everything under "Not verified".
