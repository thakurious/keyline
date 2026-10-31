# NoteLane

The falling-note lane: notes fall toward the brass hit line at the bottom, column-aligned with the `Keyboard` beneath it.

- `low` / `high` must match the Keyboard. `height` in px, `pxPerBeat` (zoom), `at` (playhead in beats), `beatsPerBar`.
- `notes`: `{midi, start, dur, role?, state?, label?}` with start and duration in beats.
  - `state`: `upcoming` (default), `active` (at the hit line now: ink ring and glow), `hit`, `missed`, `ghost` (an earlier pass, dashed, for layering on small keyboards).
- Black-key columns are shaded and every C column has a rule so the player can map lane to keys.
- Wait mode freezes `at` until the right keys are down; tempo mode advances it with the clock.
