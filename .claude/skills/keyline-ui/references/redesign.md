# Redesigning an existing screen

From taste-skill's redesign route and its retired `redesign-existing-projects` audit (`Leonxlnx/taste-skill`, MIT, see
`../NOTICE.md`), reordered for an app with a design system: fix the system before the screens.

## Rules

- **Keep the stack and the behaviour.** No framework, router or styling migration. Routes, store shape, IPC calls, tests
  and the e2e harness keep working. Information architecture (what is in the sidebar, which page holds what) is a product
  decision, outside a visual redesign.
- **Audit before touching.** Record the screen as it is (screenshots at 1440×900 and 1100×720, fresh and progressed
  profiles), list what works and must survive, then the problems with evidence (a screenshot region or `file:line`).
- **Treat the checklists as options, not defects.** A finding needs evidence that it hurts the player, breaks a rule in
  `mechanics.md`, or is a tell marked **Fix** in `tells.md`. "Could look more premium" alone is not a finding.
- **Small, reviewable steps.** One concern per change; tests and checks after each.

## Order of work

1. **Tokens and global styles**: spacing and type scales, colours, radii, focus ring, motion durations. Replace arbitrary
   values with tokens; add a token when one is missing.
2. **Shared components**: `Button`, `Panel`, `Badge`, `Icon`, inputs, `Dialog`, progress, stat tiles. A fix here fixes
   every screen.
3. **States**: hover, pressed, focus, disabled; empty, loading, error, first run.
4. **Layout and hierarchy per screen**: the one job, one primary action, grouping by spacing before boxes, alignment.
5. **Copy per screen**: labels, empty states, errors, against `06-writing-style.md`.
6. **Motion**: remove decoration, keep what answers the player, one moment per screen.
7. **Polish**: type details (tabular figures, balance, ♯ and ♭), optical alignment, long-content handling.

## Evidence

Every redesigned screen keeps a before and after screenshot pair (same profile, size and state). The audit and the
redesign write them under the e2e output folder; the ones chosen as the benchmark go into `docs/img/ui/`.
