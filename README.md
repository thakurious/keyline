# Keyline

A cross-platform (Electron) app that teaches producers to play a MIDI keyboard: chords, voicings, melodies and the
theory behind them, from a producer's perspective, adapting to keyboards from 25 to 88 keys.

## Run it

You need [Node.js](https://nodejs.org) (a current LTS) and [pnpm](https://pnpm.io). A MIDI keyboard is what Keyline
teaches on; `docs/01-product-scope.md` says what works without one.

```bash
git clone https://github.com/thakurious/keyline.git
cd keyline/app
pnpm install
pnpm samples      # downloads and checksum-verifies the extra instrument samples (once)
pnpm dev          # run with hot reload
```

Other commands, all from `app/`: `pnpm build` and `pnpm preview` (production build), `pnpm typecheck`, `pnpm lint`
(Biome and the UI rules), `pnpm test`, and `pnpm package:linux` / `package:mac` / `package:win` for an installer on that
platform (the macOS build needs a Mac). `app/README.md` has the source layout; `app/e2e/README.md` describes the
Playwright sweeps (set `KEYLINE_PLAYWRIGHT` to the folder holding `node_modules/playwright`).

The instrument recordings are freely licensed (CC0, CC BY, public domain); the credits are in `app/resources/CREDITS.md`
and the licence texts in `app/resources/licences/`.

## Where things are

- `docs/01-product-scope.md`: product scope, curriculum and decisions
- `design-system/project/`: the Keyline design system (tokens, brand book, components)
- `design/screens/project/`: screen designs
- `app/`: the Electron app (see `app/README.md`)
- `docs/02-build-plan.md`: build order and stack
- `docs/03-curriculum-engine.md`: the course (Acts, missions, style paths, side quests) and the engine behind it
- `docs/10-assistant-scope.md`: the Assistant (a Scaler-style writing desk with DAW output) and the engine work behind it
- `docs/11-roadmap.md`: the order of work across UI quality, the Assistant, and retention and the learning curve
- `docs/12-ui-audit.md` and `docs/13-ui-redesign-status.md`: the UI audit, and where the redesign stands (finished)

## Status and licence

Work in progress. Keyline is **source-available** under the [PolyForm Shield License 1.0.0](LICENSE): you can read it, run
it, change it, share it and use it for any purpose except providing a product that competes with Keyline. It is not an
open-source licence, so you cannot take the code and ship it as your own competing app. Contributions are welcome, see
[CONTRIBUTING.md](CONTRIBUTING.md). Third-party material keeps its own licences (`.claude/skills/keyline-ui/NOTICE.md`,
`app/resources/CREDITS.md`).
