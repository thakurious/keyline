import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'

/**
 * Drag to move and scroll to zoom for an SVG drawing. `base` is the width of the drawing in its own units at zoom 1, and
 * `centre` where it is centred; the result is the `viewBox` to give the `<svg>`. Elements that handle their own clicks
 * should stop the pointer going down on the way up, so they do not start a drag.
 */
export function usePanZoom(
  base: number,
  centre: { x: number; y: number },
  limits = { min: 0.5, max: 4 },
  /** When this changes the view goes back to the start, so a pan made for one drawing is not carried into another. */
  resetKey = '',
) {
  const [view, setView] = useState({ x: 0, y: 0, k: 1 })
  // biome-ignore lint/correctness/useExhaustiveDependencies: resetKey is the trigger
  useEffect(() => setView({ x: 0, y: 0, k: 1 }), [resetKey])
  const svg = useRef<SVGSVGElement>(null)
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null)

  const zoom = useCallback(
    (factor: number) =>
      setView((v) => ({ ...v, k: Math.min(limits.max, Math.max(limits.min, v.k * factor)) })),
    [limits.min, limits.max],
  )
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [zoom])

  const size = base / view.k
  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }
      ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: PointerEvent) => {
      const d = drag.current
      if (!d) return
      const scale = size / (svg.current?.clientWidth || 1)
      setView((v) => ({ ...v, x: d.vx - (e.clientX - d.x) * scale, y: d.vy - (e.clientY - d.y) * scale }))
    },
    onPointerUp: () => {
      drag.current = null
    },
    onPointerCancel: () => {
      drag.current = null
    },
  }
  return {
    svg,
    size,
    k: view.k,
    viewBox: `${centre.x + view.x - size / 2} ${centre.y + view.y - size / 2} ${size} ${size}`,
    handlers,
    zoom,
    reset: () => setView({ x: 0, y: 0, k: 1 }),
    /** Move to a point of the drawing, keeping the zoom. */
    panTo: (x: number, y: number) => setView((v) => ({ ...v, x: x - centre.x, y: y - centre.y })),
  }
}
