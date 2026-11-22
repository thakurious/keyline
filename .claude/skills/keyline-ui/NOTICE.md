# Sources and licences

This skill is Keyline's own. It adapts, summarises and in places copies guidance from:

- **Anthropic, `frontend-design` skill** (`anthropics/skills`, Apache License 2.0). Summarised in `references/tells.md`
  (the calibration list of generated-design traits, typographic tells, motion restraint, writing in design). The full
  skill is also installed as the `frontend-design` plugin and can be loaded alongside this one.
- **Vercel, Web Interface Guidelines** (`vercel-labs/web-interface-guidelines`, `command.md`, MIT License, Copyright (c)
  Vercel, Inc.). Adapted in `references/mechanics.md`. The `web-design-guidelines` skill in `vercel-labs/agent-skills`
  fetches these rules live; Keyline keeps a pinned, edited copy so reviews are repeatable and work offline.
- **Vercel, `react-best-practices` and `composition-patterns`** (`vercel-labs/agent-skills`, MIT License). Client-side
  rules summarised in `references/react.md`.
- **Leonxlnx, taste-skill** (`Leonxlnx/taste-skill` and `Leonxlnx/taste-skill-classics`, MIT License, Copyright (c) 2026
  Leonxlnx). The redesign route and the retired `redesign-existing-projects` audit, adapted in `references/redesign.md`
  and `references/tells.md`. The current taste-skill (2.5) is built for marketing websites and installs a Stop hook that
  runs its own page checker, so it is not installed in this project.

Copied 2026-11-19. To refresh, compare the upstream files with the references here and carry over what applies.
