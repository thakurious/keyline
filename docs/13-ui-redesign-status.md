# Keyline: UI redesign, status log

Status: **finished, 2026-11-22.** Resumed and completed in the working tree (not by re-running the workflow). Nothing is
committed yet. Outcome and what remains: `12-ui-audit.md`, section Status. The rest of this file is the history of the
pause.

Context: stage U of `11-roadmap.md`. The audit is `12-ui-audit.md`; the benchmark is `.claude/skills/keyline-ui/`; the
decisions are `references/decisions.md` (items 1 to 12, none open).

## Done

- **U0, the benchmark.** The `keyline-ui` skill and its references, `CLAUDE.md` at the root, and the two workflows in
  `.claude/workflows/` (`ui-audit.js`, `ui-redesign.js`).
- **U1, the audit.** Finished: `12-ui-audit.md` (110 findings kept: 7 P1, 72 P2, 31 P3; 50 system, 60 local; 5 dropped).
  130 "before" screenshots in `app/e2e/out/ui/before/` (git-ignored; recreate with `pnpm build && node e2e/shots.mjs`
  from `app/`).
- **U2, the decisions.** All twelve taken by the design lead and recorded in `decisions.md`, 2026-11-19.
- **Tooling.** `pnpm ui:check` (`app/scripts/ui-check.mjs`, baseline in `ui-baseline.json`, tests next to it) and
  `app/e2e/shots.mjs`. `@babel/parser` is now a dev dependency; `vitest.config.ts` also picks up `scripts/**/*.test.mjs`.
- **Redesign, shared layer (finished and cached).** Tokens and global styles (new type, spacing, width, radius, layer and
  motion tokens in `app.css` and `design-system/project/tokens.css` and `tokens.json`, a token consistency test, the
  bundled accidentals font, reduced-motion fixes, decorative loops and glows removed), the design-system README
  rewritten to match the decisions, and the shared components and shell (including the Engine lab leaving the player's
  sidebar).
- **Before screenshots completed** for the states the audit found missing (a composed film, a skill-tree panel, theory
  progress and others).

## Half done: the five screen fixers

The run was stopped while the five screen-group fixers were working. They had **already edited many files** (about 24
page files and 48 component files changed in total at the time of this log, together with the shared layer), but none
of them returned a result, so the workflow has no record of what each finished. Their edits are in the working tree.

State of the tree when paused (checked 2026-11-20):
- `pnpm typecheck` passes.
- `pnpm ui:check` **fails on one rule**: `title-case` finds 1 (baseline 0). The other numbers have moved down from the
  audit day: arbitrary pixel classes 474 to 225, eyebrow 97 to 51, uppercase 67 to 24, middle-dot 69 to 38, `font-mono`
  87 to 51, panels 18 to 17; raw hex and arbitrary z-index are both 0.
- Lint, the unit tests, the build, the e2e sweeps and the "after" screenshots have **not** been run on the combined tree.
- Not yet started: the verification step, both reviews, the re-fix step and the benchmark step (reference screens, the
  skill and `tells.md` updated, `ui:check` switched from counting to enforcing).

**Do not commit the tree as it is.** It is a mix of finished shared work and partly finished page work.

## How to resume

1. Check the tree first: from `app/` run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm ui:check`. Fix the
   `title-case` finding (`pnpm ui:check` names the file and line).
2. Relaunch the workflow from where it stopped:
   `Workflow({ scriptPath: ".claude/workflows/ui-redesign.js", resumeFromRunId: "wf_e18497c2-3db" })`.
   Prepare, system tokens and system components replay from the cache. The five screen fixers run again from scratch,
   but they start from the files as they are now, so they continue the half-done edits rather than redoing them. Their
   prompt tells them to apply the plan to their own files and ignore anything already done.
3. If you would rather not trust the half-done page edits, the safe reset is to keep only the shared layer: that means
   reverting the page files under `app/src/renderer/src/pages/` and the group files named in the workflow, which needs a
   careful look at `git diff` first because shared components and pages changed together.
4. After the workflow finishes: look at the before and after screenshots yourself (`app/e2e/out/ui/before` and `after`),
   then review the diff and commit in pieces (tokens and README, shared components, then one commit per screen group).

## Things to know

- **The session limit** stopped both workflow runs part-way (the audit once, the redesign twice). Each time a resume
  replayed finished steps from cache and re-ran only the failed ones. Expect the same if the limit is hit again; the
  fixers are the expensive part, about 1M tokens for the five.
- **The offline install** by the check-building step removed 72 packages from `node_modules` that the lockfile does not
  list. Tests and typecheck passed afterwards; run `pnpm install` if anything seems missing.
- **Parallel editing:** the five fixers edit different files at the same moment, so lint or a test can fail in one
  group's files while another group is mid-edit. That is expected until the verify step.
- **The Assistant track (A0) is not blocked by this**, since the harmony engine work touches no screens. A1, the first
  new screen, should wait for this to finish so it is built on the new shared components.
