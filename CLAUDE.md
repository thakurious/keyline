# Keyline

The plans live in `docs/` (start with `docs/11-roadmap.md`); the app is in `app/` (see `app/README.md`).

## UI and UX work

Before building, changing, reviewing or signing off anything the player sees (pages, components, styles, copy, motion,
states under `app/src/renderer`), load the `keyline-ui` skill (`.claude/skills/keyline-ui/`) and follow its process:
look at the screen before, plan in words, build with the tokens and shared components, look again after, and pass the
gate. Respect `references/decisions.md`: open items there are frozen until decided.

## Words

All player-facing text follows `docs/06-writing-style.md`: British spelling, sentence case, a teacher's voice, and never
the names of developer tools or the words "engine" and "generator" in front of a player.

## Checks

From `app/`: `pnpm lint` (Biome and `ui:check`), `pnpm typecheck`, `pnpm test`, `pnpm build`; the e2e sweeps in `app/e2e/` for anything visible.
