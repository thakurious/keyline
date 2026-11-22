import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react'

/**
 * The layers open over the page (dialogs, pop-overs, full-window canvases, a scene, the reward card), in the order they
 * opened. Escape goes to the top one only, so one press closes one thing: a dialog over a page closes the dialog, not
 * the dialog and the reward card and the page's own Escape at once.
 */
const stack: { id: number; onEscape: () => void }[] = []
let nextId = 1
let listening = false

function onKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Escape' || e.defaultPrevented) return
  const top = stack.at(-1)
  if (!top) return
  // The top layer owns this press: nothing underneath (a page's own Escape handler) should act on it too.
  e.preventDefault()
  e.stopImmediatePropagation()
  top.onEscape()
}

function listen() {
  if (listening || typeof window === 'undefined') return
  // Capture, so the top layer hears Escape before any page handler on the window.
  window.addEventListener('keydown', onKeyDown, true)
  listening = true
}

/** True while any layer is open: a page's own Escape handler can check this and stay out of the way. */
export function hasOpenLayer(): boolean {
  return stack.length > 0
}

/**
 * Registers a layer while `open` is true; Escape calls `onEscape` only when this layer is the top one. The handler is
 * read through a ref, so passing a new function each render does not reorder the stack.
 */
export function useLayer(onEscape: () => void, open = true) {
  const handler = useRef(onEscape)
  handler.current = onEscape
  useEffect(() => {
    if (!open) return
    listen()
    const entry = { id: nextId++, onEscape: () => handler.current() }
    stack.push(entry)
    return () => {
      const i = stack.findIndex((s) => s.id === entry.id)
      if (i >= 0) stack.splice(i, 1)
    }
  }, [open])
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function focusables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !el.hasAttribute('inert') && el.getClientRects().length > 0,
  )
}

/**
 * For a modal layer: moves focus into `box` when it opens (to `initial` if given, else the box itself), keeps Tab and
 * Shift+Tab inside it, and gives focus back to whatever had it before when the layer closes.
 */
export function useFocusTrap(box: RefObject<HTMLElement | null>, initial?: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const before = document.activeElement as HTMLElement | null
    const root = box.current
    if (!root) return
    const first = initial?.current
    if (first) first.focus()
    else if (!root.contains(document.activeElement)) root.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const list = focusables(root)
      if (!list.length) {
        e.preventDefault()
        root.focus()
        return
      }
      const firstEl = list[0] as HTMLElement
      const lastEl = list.at(-1) as HTMLElement
      const active = document.activeElement
      if (e.shiftKey && (active === firstEl || active === root)) {
        e.preventDefault()
        lastEl.focus()
      } else if (!e.shiftKey && active === lastEl) {
        e.preventDefault()
        firstEl.focus()
      } else if (!root.contains(active)) {
        e.preventDefault()
        firstEl.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      // Back to the opener, if it is still on the page.
      if (before?.isConnected) before.focus({ preventScroll: true })
    }
  }, [box, initial])
}

/**
 * For a non-modal layer: when it closes, gives focus back to the element that had it when it opened, if focus was
 * inside the layer (or nowhere). A click elsewhere that closed it keeps focus where the player clicked.
 */
export function useReturnFocus(open: boolean, box: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    const root = box.current
    return () => {
      const active = document.activeElement
      const lost = !active || active === document.body || Boolean(root?.contains(active))
      if (lost && before?.isConnected) before.focus({ preventScroll: true })
    }
  }, [open, box])
}
