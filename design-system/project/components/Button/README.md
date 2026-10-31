# Button

Buttons trigger an action; the label is a verb in sentence case ("Start lesson", "Loop section").

- `variant`: `primary` (brass fill; at most one per view, for the thing the screen is for), `secondary` (default), `ghost` (toolbars, low-emphasis), `danger` (destructive, outlined).
- `size`: `sm` 28px, `md` 36px, `lg` 44px (results screens, Cue start).
- `icon` / `iconRight`: icon names. An icon with no children makes an icon-only button: then pass `label` for screen readers.
- All other props go to the `<button>` (onClick, disabled, type).
- Don't: two primary buttons side by side; brass text links pretending to be buttons.
