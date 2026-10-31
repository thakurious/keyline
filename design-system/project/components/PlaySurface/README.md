# PlaySurface

The core play view: a `NoteLane` above a `Keyboard` with a HUD overlay, sharing one key layout.

- Takes the props of both: `low`, `high`, `notes`, `at`, `keys`, `labels`, `middleC`, `playable`, plus `laneHeight`, `keyboardHeight`, `pxPerBeat`.
- `hud`: nodes laid out across the top (left: `ChordReadout`; right: `Judgement`). The HUD fades into the lane so notes stay visible beneath it.
- Give it the full content width. Toolbars (mode, tempo, loop, device) sit outside, above it.
