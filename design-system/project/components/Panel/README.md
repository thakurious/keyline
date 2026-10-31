# Panel

The standard container for a group of related content.

- `eyebrow` (uppercase context line), `title`, `actions` (buttons, right-aligned), `children`.
- `tone`: `default` (`stage-100`), `raised` (`stage-200` + `shadow-raised`; dialogs, popovers), `inset` (`stage-0`; wells inside another panel).
- Panels sit on `stage-50`. Don't nest default panels; use `inset` inside.
