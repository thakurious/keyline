# Keyline: Build Plan

The order we build the app in. Each step ends with something that runs.

| Step | What | Status |
|---|---|---|
| 1 | **App skeleton.** Electron + Vite + React + TypeScript + Tailwind, the design system as React components, app shell, routing, component gallery | Done |
| 2 | **MIDI and sound.** Device detection, calibration flow, octave-shift tracking, latency test, built-in sampler (free piano and orchestral samples), Settings page | Next |
| 3 | **Theory engine and grading.** Note spelling, chords, scales, keys; grading for pitch, timing, velocity and legato overlap | |
| 4 | **Play view.** Falling notes driven by a clock, wait and tempo modes, live feedback, results screen | |
| 5 | **Lessons and course data.** Lesson format, exercise generators, Track 1–3 content, course map; vault importer for theory chapters | |
| 6 | **Progress and game system.** SQLite storage (`node:sqlite` in the main process), XP, levels, stars, mastery tiers, streaks, achievements, spaced review | |
| 7 | **Practice builder** | |
| 8 | **Theory courses.** Crash Course, Deep Theory, placement test, glossary, everywhere-glossary | |
| 9 | **Library.** Mood Codex, My music (MIDI import, progression input, `.mid` export) | |
| 10 | **Cues, onboarding, packaging.** Cue flow, first-run onboarding, installers for Linux, macOS and Windows | |

## Stack (step 1)

| Part | Choice |
|---|---|
| Runtime | Electron 45 (Chromium 156, Node 24) |
| Build | electron-vite 6 on Vite 8 (Rolldown) |
| UI | React 19, Tailwind CSS 4 (tokens in `@theme`), TanStack Router (hash history) |
| State | Zustand 5 |
| Language | TypeScript 7 (native compiler), strict |
| Lint and format | Biome 2 |
| Tests | Vitest 5 + happy-dom |
| Storage (from step 6) | Node's built-in `node:sqlite`, so there is no native module to rebuild per platform |
| Packaging | electron-builder 26 |
| Fonts | Bundled through Fontsource, so the app works fully offline |

## Notes

- Web MIDI in Electron needs the `midiSysex` permission even for plain note messages: current Chromium gates all
  Web MIDI behind it. Both `midi` and `midiSysex` are allowed in `src/main/index.ts`; nothing else is.
- The renderer runs sandboxed with context isolation. The preload is CommonJS because sandboxed preloads must be.
- React Compiler is not enabled yet: its Babel integration for `@vitejs/plugin-react` 6 has a peer-version mismatch.
  Revisit when that settles.
