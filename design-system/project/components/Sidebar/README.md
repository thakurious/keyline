# Sidebar

The app's main navigation: the Keyline mark and wordmark, grouped nav items and a footer slot.

- `items`: `{id, label, icon, group?, count?}`. Items without a group come first. `count` shows a brass pill (due reviews).
- `active` + `onSelect`, or `defaultActive`.
- `footer`: put the `DeviceChip` here so the keyboard status is always visible.
- Width is fixed at 232px; the sidebar sits on `stage-0` against the `stage-50` content.
