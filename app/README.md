# Keyline app

The Electron desktop app. See `../docs/01-product-scope.md` for what it is and `../docs/02-build-plan.md` for
where the build is.

## Commands

```bash
pnpm install
pnpm samples      # download and verify instrument samples (once)
pnpm dev          # run with hot reload
pnpm build        # production build into out/
pnpm preview      # run the production build
pnpm typecheck
pnpm lint         # Biome and the UI rules (ui:check); `pnpm format` applies fixes
pnpm test
pnpm package      # installer for the current platform (package:linux / :mac / :win)
```

In development the sidebar has a **Components** page (`#/dev/components`) that shows every design-system
component, for checking against the design.

## Layout

```
src/
  main/            Electron main process: window, security, permissions
  preload/         Sandboxed preload; exposes window.keyline
  renderer/
    index.html     Content-Security-Policy lives here
    src/
      styles/      Tailwind entry and design tokens (@theme)
      lib/         Helpers (cn, music geometry)
      components/  ui · music · game · theory · shell
      pages/       One file per screen
      stores/      Zustand stores
      app/         App shell
      router.tsx   Routes
```

Design tokens mirror `../design-system/project/tokens.json`. The default Tailwind palette is switched off, so
every colour comes from those tokens (`bg-stage-100`, `text-ink-muted`, `text-brass` and so on).
