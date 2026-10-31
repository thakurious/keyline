# Keyboard

The on-screen keyboard that mirrors the player's connected range.

- `low` / `high`: MIDI note numbers; both must be white keys. Default 48 to 72 (25 keys).
- `keys`: `{[midi]: {role?, status?, finger?, label?}}`.
  - `role`: `root`, `third`, `fifth`, `seventh`, `ext`, `melody`. Colours the key with the matching `note-*` token.
  - `status`: `target` (play this next: tinted with an inset ring), `held` (the player is holding it), `correct`, `wrong`.
  - `finger`: 1 to 5. `label` overrides the printed name (use degree labels R, 3, 5, 7).
- `labels`: `c` (only Cs, default), `all`, `active` (only keys with a role or status), `none`.
- `middleC`: 3 (DAW naming, MIDI 60 = C3, default) 4 (scientific) or 5 (FL Studio). Follows the user's setting.
- `playable`: `[lo, hi]`. Keys outside it are dimmed (e.g. a larger diagram shown to a 25-key user).
- Colour is never the only signal: a role key always carries a degree label, and status keys are paired with a `Judgement` in the HUD.
