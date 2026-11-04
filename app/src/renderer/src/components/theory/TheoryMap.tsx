import { useMemo, useState } from 'react'
import type { ChapterState } from '@/components/theory/reading'
import {
  EDGES,
  type GraphNode,
  NODE_BY_ID,
  NODES,
  PART_TITLE,
  type Placed,
  partColour,
} from '@/engine/theorygraph'
import { usePanZoom } from '@/lib/panzoom'

interface Props {
  /** Where each chapter is drawn. */
  place: Map<string, Placed>
  /** The chapters to draw: all of them, or those near one. */
  visible: Set<string>
  selected?: string
  onSelect: (id: string) => void
  stateOf: (id: string) => ChapterState
  /** Showing the chapters near one: every dot is named. */
  local?: boolean
}

const radius = (n: GraphNode) => 4.5 + Math.min(6, Math.sqrt(n.degree) * 1.15)

/**
 * The Deep Theory chapters as a map, drawn like a note graph: a dot for each chapter, a line for each "builds on" link,
 * coloured by part. A chapter you have read is solid; one you have not is an outline. Pointing at or choosing a chapter
 * lights it and the ones it connects to and fades the rest.
 */
export function TheoryMap({ place, visible, selected, onSelect, stateOf, local }: Props) {
  const [hover, setHover] = useState<string>()
  const parts = useMemo(() => {
    const sums = new Map<string, { x: number; y: number; n: number }>()
    for (const n of NODES) {
      const p = place.get(n.id)
      if (!p || !visible.has(n.id) || !n.part) continue
      const s = sums.get(n.part) ?? { x: 0, y: 0, n: 0 }
      sums.set(n.part, { x: s.x + p.x, y: s.y + p.y, n: s.n + 1 })
    }
    // Each part is named just outside its own cluster, on the side away from the middle of the map.
    const centres = [...sums].map(([part, s]) => ({ part, x: s.x / s.n, y: s.y / s.n }))
    const mx = centres.reduce((a, c) => a + c.x, 0) / (centres.length || 1)
    const my = centres.reduce((a, c) => a + c.y, 0) / (centres.length || 1)
    return centres.map((c) => {
      let reach = 0
      for (const n of NODES) {
        const p = n.part === c.part && visible.has(n.id) ? place.get(n.id) : undefined
        if (p) reach = Math.max(reach, Math.hypot(p.x - c.x, p.y - c.y))
      }
      const d = Math.hypot(c.x - mx, c.y - my) || 1
      return {
        part: c.part,
        x: c.x + ((c.x - mx) / d) * (reach + 26),
        y: c.y + ((c.y - my) / d) * (reach + 26),
      }
    })
  }, [place, visible])
  const fit = useMemo(() => {
    const pts = NODES.filter((n) => visible.has(n.id) && place.has(n.id)).map(
      (n) => place.get(n.id) as Placed,
    )
    if (!pts.length) return { cx: 0, cy: 0, size: 600 }
    const labels = local ? [] : parts
    const xs = [...pts.map((p) => p.x), ...labels.map((l) => l.x)]
    const ys = [...pts.map((p) => p.y), ...labels.map((l) => l.y)]
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, size: Math.max(x1 - x0, y1 - y0, 220) + 110 }
  }, [visible, place, parts, local])
  const pz = usePanZoom(
    fit.size,
    { x: fit.cx, y: fit.cy },
    { min: 0.6, max: 5 },
    `${visible.size}:${fit.cx.toFixed(0)}:${fit.cy.toFixed(0)}`,
  )
  const focus = hover ?? selected
  const lit = useMemo(() => {
    if (!focus) return undefined
    const n = NODE_BY_ID.get(focus)
    return new Set([focus, ...(n?.from ?? []), ...(n?.to ?? [])])
  }, [focus])
  // One unit of the drawing is this many screen pixels' worth of size, so text and strokes keep a steady size on screen.
  const u = pz.size / 720
  const wholeMap = !local

  return (
    <div className="relative overflow-hidden rounded-md border border-line bg-stage-0">
      <svg
        // Remount when what is shown changes, so the view fits the new set.
        key={`${visible.size}:${fit.cx.toFixed(0)}:${fit.cy.toFixed(0)}`}
        ref={pz.svg}
        viewBox={pz.viewBox}
        className="block h-[680px] w-full cursor-grab touch-none select-none active:cursor-grabbing"
        role="img"
        aria-label="Map of Deep Theory chapters and how they build on each other"
        {...pz.handlers}
      >
        {EDGES.map((e) => {
          if (!visible.has(e.from) || !visible.has(e.to)) return null
          const [a, b] = [place.get(e.from), place.get(e.to)]
          if (!a || !b) return null
          const on = lit ? e.from === focus || e.to === focus : false
          return (
            <line
              key={`${e.from}>${e.to}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={on ? 'var(--color-brass)' : 'var(--color-ink-faint)'}
              strokeOpacity={on ? 0.9 : lit ? 0.07 : 0.2}
              strokeWidth={(on ? 1.8 : 0.9) * u}
            />
          )
        })}
        {wholeMap &&
          parts.map(({ part, x, y }) => (
            <text
              key={part}
              x={x}
              y={y}
              textAnchor="middle"
              className="pointer-events-none font-semibold tracking-wider uppercase"
              style={{ fontSize: 15 * u, fill: partColour(part), opacity: 0.8 }}
              stroke="var(--color-stage-0)"
              strokeWidth={4 * u}
              paintOrder="stroke"
            >
              {PART_TITLE.get(part)}
            </text>
          ))}
        {NODES.map((n) => {
          if (!visible.has(n.id)) return null
          const p = place.get(n.id)
          if (!p) return null
          const r = radius(n) * Math.max(0.5, u * 0.9)
          const colour = partColour(n.part)
          const read = stateOf(n.id) !== 'unread'
          const faded = lit && !local ? !lit.has(n.id) : false
          const isSel = selected === n.id
          const named =
            isSel || n.id === hover || (lit?.has(n.id) && !faded && !wholeMap) || local || pz.k >= 2.6
          return (
            // biome-ignore lint/a11y/useSemanticElements: an SVG group cannot be a button element
            <g
              key={n.id}
              transform={`translate(${p.x} ${p.y})`}
              role="button"
              tabIndex={0}
              aria-label={`${n.label} ${n.title}${read ? ', read' : ''}`}
              aria-pressed={isSel}
              opacity={faded ? 0.18 : 1}
              className="cursor-pointer"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onSelect(n.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(n.id))}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover(undefined)}
              onFocus={() => setHover(n.id)}
              onBlur={() => setHover(undefined)}
            >
              <circle r={r + 5} fill="transparent" />
              <circle
                r={r}
                fill={read ? colour : 'var(--color-stage-0)'}
                stroke={colour}
                strokeWidth={read ? 0 : 1.8 * u}
              />
              {isSel && (
                <circle
                  r={r + 4 * Math.min(1.5, u)}
                  fill="none"
                  stroke="var(--color-sky)"
                  strokeWidth={1.6}
                />
              )}
              {named && (
                <text
                  y={r + 13 * u}
                  textAnchor="middle"
                  className="pointer-events-none fill-ink font-medium"
                  style={{ fontSize: 12 * u }}
                  stroke="var(--color-stage-0)"
                  strokeWidth={3.5 * u}
                  paintOrder="stroke"
                >
                  {n.title}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <div className="absolute right-3 bottom-3 flex flex-col gap-1">
        {[
          ['+', 'Zoom in', () => pz.zoom(1.25)],
          ['−', 'Zoom out', () => pz.zoom(1 / 1.25)],
          ['⟲', 'Reset the view', pz.reset],
        ].map(([glyph, label, act]) => (
          <button
            key={label as string}
            type="button"
            aria-label={label as string}
            onClick={act as () => void}
            className="grid size-8 place-items-center rounded-sm border border-line-control bg-stage-200 text-ink hover:bg-stage-300"
          >
            {glyph as string}
          </button>
        ))}
      </div>
    </div>
  )
}
