import { type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  type BranchState,
  FAMILY_LABEL,
  FIRST_RING,
  layout,
  NODE_BY_ID,
  NODES,
  type NodeState,
  RING,
} from '@/engine/skilltree'
import { useMotion } from '@/lib/motion'

const TIER_COLOUR = [
  'var(--color-stage-300)',
  'var(--color-tier-bronze)',
  'var(--color-tier-silver)',
  'var(--color-tier-gold)',
  'var(--color-tier-platinum)',
]
const NODE_R = 11

/** The tier each of a ring's segments shows: the best first, so a ring fills in order of how far along it is. */
function segments(state: NodeState): number[] {
  const { counts, keys } = state
  const out: number[] = []
  for (let i = 0; i < keys; i++) {
    out.push(
      i < counts.platinum ? 4 : i < counts.gold ? 3 : i < counts.silver ? 2 : i < counts.bronze ? 1 : 0,
    )
  }
  return out
}

function arc(r: number, from: number, to: number): string {
  const [x1, y1] = [Math.cos(from) * r, Math.sin(from) * r]
  const [x2, y2] = [Math.cos(to) * r, Math.sin(to) * r]
  return `M${x1} ${y1} A${r} ${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${x2} ${y2}`
}

function Ring({ state }: { state: NodeState }) {
  const segs = segments(state)
  if (segs.length === 1)
    return <circle r={NODE_R} fill="none" stroke={TIER_COLOUR[segs[0] as number]} strokeWidth={4} />
  const step = (Math.PI * 2) / segs.length
  const gap = Math.min(0.12, step * 0.25)
  return (
    <>
      {segs.map((tier, i) => (
        <path
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed ring of segments
          key={i}
          d={arc(NODE_R, -Math.PI / 2 + i * step + gap / 2, -Math.PI / 2 + (i + 1) * step - gap / 2)}
          fill="none"
          stroke={TIER_COLOUR[tier]}
          strokeWidth={4}
        />
      ))}
    </>
  )
}

interface Props {
  states: Map<string, NodeState>
  branches: BranchState[]
  selected?: string
  onSelect: (id: string) => void
  /** Nodes that have just lit, to flash. */
  fresh: Set<string>
  /** Nodes to dim: everything outside the filter. */
  dim?: (id: string) => boolean
}

/**
 * The skills as a constellation: the keyboard at the centre, each family in its own sector, distance from the centre
 * showing how advanced a skill is. Drag to move, scroll or use the buttons to zoom. A node's ring has a segment for each
 * key, filled by tier; a skill not yet reached is a faint outline, and one further off is not drawn at all.
 */
export function Constellation({ states, branches, selected, onSelect, fresh, dim }: Props) {
  const { place, sectors } = useMemo(() => layout(), [])
  const motion = useMotion()
  const [view, setView] = useState({ x: 0, y: 0, k: 1 })
  // Fit the view to what has appeared, so a new player sees a few lit points up close and a veteran the whole sky.
  const fit = useMemo(() => {
    let minX = 0
    let maxX = 0
    let minY = 0
    let maxY = 0
    const reach = new Map<string, number>()
    for (const n of NODES) {
      const st = states.get(n.id)
      const p = place.get(n.id)
      if (!st || !p || st.visibility === 'hidden') continue
      reach.set(n.family, Math.max(reach.get(n.family) ?? 0, p.r))
      minX = Math.min(minX, p.x)
      maxX = Math.max(maxX, p.x)
      minY = Math.min(minY, p.y)
      maxY = Math.max(maxY, p.y)
    }
    for (const sec of sectors) {
      const r = (reach.get(sec.family) ?? 0) + 54
      if (!reach.has(sec.family)) continue
      const a = (sec.from + sec.to) / 2
      minX = Math.min(minX, Math.cos(a) * r - 60)
      maxX = Math.max(maxX, Math.cos(a) * r + 60)
      minY = Math.min(minY, Math.sin(a) * r)
      maxY = Math.max(maxY, Math.sin(a) * r)
    }
    const size = Math.max(maxX - minX, maxY - minY, 380) + 120
    return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, size, reach }
  }, [states, place, sectors])
  const [hover, setHover] = useState<string>()
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null)
  const box = useRef<SVGSVGElement>(null)

  const zoom = useCallback(
    (factor: number) => setView((v) => ({ ...v, k: Math.min(3.2, Math.max(0.6, v.k * factor)) })),
    [],
  )
  useEffect(() => {
    const el = box.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [zoom])

  const down = (e: PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    const scale = fit.size / (box.current?.clientWidth || 1) / view.k
    setView((v) => ({ ...v, x: d.vx - (e.clientX - d.x) * scale, y: d.vy - (e.clientY - d.y) * scale }))
  }
  const up = () => {
    drag.current = null
  }

  const size = fit.size / view.k
  const u = Math.min(2.2, Math.max(0.8, size / 640))
  const crowned = new Set(branches.filter((b) => b.crowned).map((b) => b.family))
  const labelFor = hover ?? selected

  return (
    <div className="relative overflow-hidden rounded-md border border-line bg-stage-0">
      <svg
        ref={box}
        viewBox={`${fit.cx + view.x - size / 2} ${fit.cy + view.y - size / 2} ${size} ${size}`}
        className="block h-[640px] w-full cursor-grab touch-none select-none active:cursor-grabbing"
        role="img"
        aria-label="Skill Tree constellation"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {/* The rings: how far along a skill is. */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <circle
            key={i + 1}
            r={FIRST_RING + i * RING}
            fill="none"
            stroke="var(--color-line-soft)"
            strokeDasharray="2 6"
          />
        ))}
        {/* Sector labels, once something in the family has appeared */}
        {sectors.map(({ family, from, to }) => {
          const reach = fit.reach.get(family)
          if (reach === undefined) return null
          const a = (from + to) / 2
          const r = reach + 54
          return (
            <text
              key={family}
              x={Math.cos(a) * r}
              y={Math.sin(a) * r}
              textAnchor="middle"
              className="fill-ink-faint font-semibold tracking-wider uppercase"
              style={{ fontSize: 13 * u }}
            >
              {FAMILY_LABEL[family]}
              {crowned.has(family) ? ' · crowned' : ''}
            </text>
          )
        })}
        {/* Edges */}
        {NODES.map((n) =>
          n.parents.map((p) => {
            const [a, b] = [place.get(p), place.get(n.id)]
            const [sa, sb] = [states.get(p), states.get(n.id)]
            if (!a || !b || !sa || !sb || sb.visibility === 'hidden' || sa.visibility === 'hidden')
              return null
            const done = sa.solid && sb.started
            return (
              <line
                key={`${p}>${n.id}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={done ? 'var(--color-brass)' : 'var(--color-line-control)'}
                strokeOpacity={done ? 0.7 : 0.35}
                strokeWidth={done ? 1.6 : 1}
                strokeDasharray={sb.started ? undefined : '3 4'}
              />
            )
          }),
        )}
        {/* Nodes */}
        {NODES.map((n) => {
          const s = states.get(n.id)
          const p = place.get(n.id)
          if (!s || !p || s.visibility === 'hidden') return null
          const lit = s.visibility === 'lit'
          const isSel = selected === n.id
          return (
            // biome-ignore lint/a11y/useSemanticElements: an SVG group cannot be a button element
            <g
              key={n.id}
              transform={`translate(${p.x} ${p.y}) scale(${Math.min(1.25, Math.max(1, u * 0.85))})`}
              role="button"
              tabIndex={0}
              aria-label={`${n.label}${lit ? `, ${s.counts.bronze} of ${s.keys} started` : ', not started'}${s.crown ? ', crowned' : ''}`}
              aria-pressed={isSel}
              opacity={dim?.(n.id) ? 0.25 : 1}
              className={fresh.has(n.id) ? 'kl-claim cursor-pointer' : 'cursor-pointer'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onSelect(n.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(n.id))}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover(undefined)}
              onFocus={() => setHover(n.id)}
              onBlur={() => setHover(undefined)}
            >
              <circle r={NODE_R + 8} fill="transparent" />
              {s.recommended && motion === 'full' && (
                <circle r={NODE_R + 6} fill="none" stroke="var(--color-brass)" className="kl-ping" />
              )}
              {lit ? (
                <>
                  <circle r={NODE_R - 2} fill="var(--color-stage-100)" />
                  <Ring state={s} />
                </>
              ) : (
                <circle
                  r={NODE_R - 3}
                  fill="var(--color-stage-0)"
                  stroke="var(--color-line-control)"
                  strokeDasharray="2 3"
                />
              )}
              {s.crown && (
                <path
                  d="M-6 -3 L-4 -9 L-1.5 -5.5 L0 -10 L1.5 -5.5 L4 -9 L6 -3 Z"
                  transform={`translate(0 ${-NODE_R - 1})`}
                  fill={s.crown === 'gold' ? 'var(--color-tier-gold)' : 'var(--color-tier-silver)'}
                />
              )}
              {isSel && <circle r={NODE_R + 5} fill="none" stroke="var(--color-sky)" strokeWidth={1.5} />}
            </g>
          )
        })}
        {/* The name of the skill pointed at */}
        {labelFor &&
          (() => {
            const p = place.get(labelFor)
            const n = NODE_BY_ID.get(labelFor)
            if (!p || !n || states.get(labelFor)?.visibility === 'hidden') return null
            return (
              <text
                x={p.x}
                y={p.y + (NODE_R + 18) * Math.max(1, u * 0.9)}
                textAnchor="middle"
                className="pointer-events-none fill-ink font-semibold"
                style={{ fontSize: 12 * u }}
                stroke="var(--color-stage-0)"
                strokeWidth={4}
                paintOrder="stroke"
              >
                {n.label}
              </text>
            )
          })()}
      </svg>
      <div className="absolute right-3 bottom-3 flex flex-col gap-1">
        {[
          ['+', 'Zoom in', () => zoom(1.25)],
          ['−', 'Zoom out', () => zoom(1 / 1.25)],
          ['⟲', 'Reset the view', () => setView({ x: 0, y: 0, k: 1 })],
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
