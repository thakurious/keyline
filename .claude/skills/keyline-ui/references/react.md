# React rules that matter for Keyline

Keyline is React 19 with Vite, TanStack Router, Zustand and Tailwind 4, in Electron: no server rendering, no Next.js.
From Vercel's `react-best-practices` and `composition-patterns` (`vercel-labs/agent-skills`, MIT, see `../NOTICE.md`),
only the client-side parts apply. Read the full rule files there when a change is about performance or component APIs.

## Rendering and re-renders (matters most in the play view and canvases)

- Subscribe to the smallest slice of a Zustand store (`useStore((s) => s.x)`), never the whole store.
- Derive values during render instead of syncing them into state with an effect.
- Keep animation and per-frame values out of React state: refs, canvas, CSS variables or the motion library's values.
- Memoise expensive children only where profiling shows re-renders; don't memoise everything.
- Hoist static JSX and constant objects out of components; avoid inline objects as props to memoised children.
- Use `startTransition` for non-urgent updates (filters, searches) so input stays responsive.
- Long lists: virtualise or `content-visibility: auto`.

## Loading

- Load heavy, rarely used screens and data (Deep Theory, the Map of ideas, sample packs) on demand with dynamic imports.
- Import modules directly, not through barrel files that pull in everything.
- Start independent async work together (`Promise.all`), await late.

## Component design

- Prefer composition (children, compound components such as `Panel.Header`) over components with many boolean props.
- One component per job; a variant that needs a new boolean is often a new component.
- Lift state to the lowest common owner; keep it local otherwise.
- React 19: `ref` is a normal prop (no `forwardRef` for new components); use `use()` where it simplifies context reads.
