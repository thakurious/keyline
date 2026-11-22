import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'

interface Camera {
  /** Where the view is centred, relative to the drawing's own centre. */
  x: number
  y: number
  k: number
}

const START: Camera = { x: 0, y: 0, k: 1 }

/**
 * A camera for an SVG drawing, behaving like a design canvas: pinch or Ctrl+scroll zooms towards the pointer, two-finger
 * scroll and drag move, a notch of a mouse wheel zooms, and `flyTo` glides to a point. `base` is how much of the drawing
 * (in its own units) fits the smaller side of the view at zoom 1 and `centre` is where it is centred. The result has the
 * `viewBox` for the `<svg>` and `upp`, the drawing units in one screen pixel, to keep text and strokes a steady size.
 * Elements that handle their own clicks should stop the pointer going down on the way up, so they do not start a drag.
 */
export function usePanZoom(
  base: number,
  centre: { x: number; y: number },
  limits = { min: 0.5, max: 4 },
  /** When this changes the view goes back to the start, so a pan made for one drawing is not carried into another. */
  resetKey = '',
  /** Glide rather than jump; false when the player has asked for less motion. */
  animate = true,
  /**
   * For a canvas inside a scrolling page: an ordinary wheel scrolls the page, and only a pinch or Ctrl/⌘ and the wheel
   * zooms, so scrolling past the canvas never gets caught in it.
   */
  wheelScrollsPage = false,
) {
  const [cam, setCam] = useState<Camera>(START)
  const [box, setBox] = useState({ w: 1000, h: 680 })
  const svg = useRef<SVGSVGElement>(null)
  const camRef = useRef(cam)
  const drag = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null)
  const frame = useRef(0)
  const live = useRef({ base, centre, limits, box, animate })
  live.current = { base, centre, limits, box, animate }
  const scrollsPage = useRef(wheelScrollsPage)
  scrollsPage.current = wheelScrollsPage
  const set = useCallback((c: Camera) => {
    camRef.current = c
    setCam(c)
  }, [])

  const upp = base / cam.k / Math.min(box.w, box.h)
  const clampK = useCallback(
    (k: number) => Math.min(limits.max, Math.max(limits.min, k)),
    [limits.min, limits.max],
  )

  const stop = useCallback(() => cancelAnimationFrame(frame.current), [])
  const flyTo = useCallback(
    (to: Camera) => {
      cancelAnimationFrame(frame.current)
      const from = camRef.current
      if (!live.current.animate) return set(to)
      const t0 = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / 420)
        const e = 1 - (1 - t) ** 3
        set({
          x: from.x + (to.x - from.x) * e,
          y: from.y + (to.y - from.y) * e,
          k: from.k + (to.k - from.k) * e,
        })
        if (t < 1) frame.current = requestAnimationFrame(step)
      }
      frame.current = requestAnimationFrame(step)
    },
    [set],
  )

  /** Zoom by a factor, keeping the drawing point under `at` (pixels from the view's centre) where it is. */
  const zoomAt = useCallback(
    (factor: number, at: { x: number; y: number } = { x: 0, y: 0 }, glide = false) => {
      const c = camRef.current
      const k = clampK(c.k * factor)
      const { base: b, box: bx } = live.current
      const before = b / c.k / Math.min(bx.w, bx.h)
      const after = b / k / Math.min(bx.w, bx.h)
      const next = { x: c.x + at.x * (before - after), y: c.y + at.y * (before - after), k }
      if (glide) flyTo(next)
      else set(next)
    },
    [clampK, flyTo, set],
  )

  useEffect(() => {
    const el = svg.current
    if (!el) return
    const measure = () => setBox({ w: el.clientWidth || 1000, h: el.clientHeight || 680 })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    const wheel = (e: WheelEvent) => {
      if (scrollsPage.current && !e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      cancelAnimationFrame(frame.current)
      const r = el.getBoundingClientRect()
      const at = { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }
      // A pinch arrives as a wheel with Ctrl held; a mouse wheel turns in whole notches; anything else is two-finger scroll.
      const notch =
        e.deltaMode !== 0 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY))
      if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.012), at)
      else if (notch) zoomAt(Math.exp(-Math.sign(e.deltaY) * 0.18), at)
      else {
        const c = camRef.current
        const u = live.current.base / c.k / Math.min(live.current.box.w, live.current.box.h)
        set({ ...c, x: c.x + e.deltaX * u, y: c.y + e.deltaY * u })
      }
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      observer.disconnect()
      el.removeEventListener('wheel', wheel)
    }
  }, [zoomAt, set])

  // biome-ignore lint/correctness/useExhaustiveDependencies: resetKey is the trigger
  useEffect(() => {
    stop()
    set(START)
  }, [resetKey, set, stop])
  useEffect(() => stop, [stop])

  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      stop()
      drag.current = { x: e.clientX, y: e.clientY, cx: camRef.current.x, cy: camRef.current.y }
      ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: PointerEvent) => {
      const d = drag.current
      if (!d) return
      const u = live.current.base / camRef.current.k / Math.min(live.current.box.w, live.current.box.h)
      set({ ...camRef.current, x: d.cx - (e.clientX - d.x) * u, y: d.cy - (e.clientY - d.y) * u })
    },
    onPointerUp: () => {
      drag.current = null
    },
    onPointerCancel: () => {
      drag.current = null
    },
  }
  const [w, h] = [box.w * upp, box.h * upp]
  return {
    svg,
    k: cam.k,
    upp,
    viewBox: `${centre.x + cam.x - w / 2} ${centre.y + cam.y - h / 2} ${w} ${h}`,
    handlers,
    zoom: (factor: number) => zoomAt(factor, undefined, true),
    reset: () => flyTo(START),
    /** Glide so the drawing point (x, y), in the drawing's own coordinates, is in the middle, optionally at a new zoom. */
    flyTo: (x: number, y: number, k?: number) =>
      flyTo({ x: x - live.current.centre.x, y: y - live.current.centre.y, k: clampK(k ?? camRef.current.k) }),
  }
}
