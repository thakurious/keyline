---
name: keyline-ui
description: >-
  Keyline's UI and UX quality bar. Use before building, changing, redesigning, reviewing or auditing anything the player
  sees in the Keyline app (pages, components, styles, copy, motion, states) under app/src/renderer, and before signing off
  any new UI feature. It sets the order of authority between Keyline's own design system and the outside guidance it
  borrows from (Anthropic's frontend-design, Vercel's Web Interface Guidelines and React rules, taste-skill's redesign
  audit), the process (before, plan, build, after, gate), and the definition of done.
---

# Keyline UI: the quality bar

Keyline should look and behave like a professional instrument made by a small, opinionated studio: a scoring stage at
night, quiet and precise, with brass light where something matters. Nothing should read as assembled from defaults.

## 1. Order of authority

When two sources disagree, the higher one wins. Say which rule you followed when it matters.

1. **The player's needs and accessibility**: contrast, focus, keyboard operation, reduced motion, colour-blind safety.
2. **Keyline's own decisions**: `design-system/project/README.md` and `tokens.css`, `docs/06-writing-style.md` (British
   spelling, sentence case, teacher's voice, never "engine" or "generator" in front of a player), and any decision recorded
   in `references/decisions.md`.
3. **Taste and direction**: Anthropic's frontend-design guidance, summarised in `references/tells.md`.
4. **Mechanics**: `references/mechanics.md` (Vercel's Web Interface Guidelines, adapted for a desktop Electron app) and
   `references/react.md` (the parts of Vercel's React rules that matter here).
5. **Redesign checklists**: taste-skill's redesign audit, folded into `references/tells.md` and `references/redesign.md`.
   Much of it is written for marketing websites (heroes, photographs, cookie banners); ignore what does not apply.

Outside guidance never overrides Keyline's look by itself: Bodoni Moda, Hanken Grotesk, IBM Plex Mono, the stage colours
and the brass accent are decisions, not accidents. A change to them is a design-system change (section 4), made once, in
the tokens, with the product owner's agreement.

## 2. The process for any UI change

1. **Before.** Look at the screen as it is: run the app (or `app/e2e/shots.mjs` once it exists) and look at the
   screenshot. Read the page and the shared components it uses. Note what works and must survive.
2. **Plan in words first.** One line on the screen's job (the one question it answers for the player), then what is
   primary, what is secondary and what can go. Check the plan against `references/tells.md`: if it is what you would
   produce for any app, change it and say why.
3. **Build with the system.** Tokens and shared components (`components/ui/*`, `Panel`, `Button`, `Badge`, `Icon`), not
   one-off values. No arbitrary pixel sizes, hex colours or z-index values when a token exists; if a token is missing,
   add it to the tokens instead of hard-coding.
4. **After.** Screenshot the same states again (at least 1440×900, plus 1100×720 for dense screens) and compare. Cover the
   empty, loading, error and first-run states, not only the full one.
5. **Gate.** `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm ui:check` (once it exists) all pass; the e2e layout
   and focus sweeps show nothing new. A finding you choose not to fix is written down with the reason.

## 3. Definition of done

- The screen's one job is obvious in two seconds; there is one primary (brass) action per view.
- Every value comes from a token; every component comes from the shared set or becomes part of it.
- Empty, loading, error and first-time states exist and say what to do next.
- Keyboard: every control reachable, a visible focus ring, Escape closes the top layer.
- Motion answers the player's actions or marks a musical moment; nothing loops for decoration; reduced motion respected.
- Copy follows `docs/06-writing-style.md`: plain verbs, sentence case, no exclamation marks, errors say how to fix.
- Before and after screenshots are saved for anything visible that changed.

## 4. Changing the design system

A pattern that repeats across screens is fixed **once**, at the system level (tokens, `app.css`, a shared component),
never screen by screen. Contested patterns (listed in `references/decisions.md` as *open*) are frozen until decided: do
not add new instances, and do not remove existing ones piecemeal.

## 5. References

- `references/tells.md`: the tells of generated interfaces, judged against Keyline (keep, fix or not relevant).
- `references/mechanics.md`: accessibility, focus, forms, motion, typography, content and performance rules.
- `references/react.md`: component and rendering rules for this React 19 app.
- `references/redesign.md`: how to audit and redesign an existing screen without breaking it.
- `references/decisions.md`: design decisions taken (and still open), which every change must respect.
- `NOTICE.md`: where the borrowed guidance comes from, and its licences.

## 6. Reference screens

What good looks like in this app, 1440 px, progressed profile (before and after the 2026-11 redesign), in `docs/img/ui/`:
Today (`today-*`), Course (`course-*`), the play view mid-exercise (`play--mid-exercise-*`), results
(`play-results--after-session-*`), Theory (`theory-*`), the Skill tree node panel (`skills--node-panel-*`), Settings
(`settings-*`) and a composed film (`film--composed-*`). Match the "after" images: sentence-case headings instead of
labels, one brass action, rows instead of a card per item, Hanken for numerals outside the play surface.

`pnpm lint` runs `ui:check` as well as Biome. Every rule is enforced now: counts may only go down
(`pnpm ui:check --write-baseline` after removing findings). What is still counted is the accepted exceptions: geometry
and shadows for pixels, the play surface and result tables for mono, short metadata for middle dots.
