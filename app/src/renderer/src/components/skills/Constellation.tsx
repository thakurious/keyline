import { useEffect, useMemo, useRef, useState } from 'react'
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
import { usePanZoom } from '@/lib/panzoom'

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
  /** The big canvas: fills its parent, spreads the skills apart and glides to the one chosen. */
  full?: boolean
}

const SPREAD = 2.3

/**
 * The skills as a constellation: the keyboard at the centre, each family in its own sector, distance from the centre
 * showing how advanced a skill is. Drag to move, scroll or use the buttons to zoom. A node's ring has a segment for each
 * key, filled by tier; a skill not yet reached is a faint outline, and one further off is not drawn at all.
 */
export function Constellation({ states, branches, selected, onSelect, fresh, dim, full }: Props) {
  const spread = full ? SPREAD : 1
  const { place, sectors } = useMemo(() => {
    const l = layout()
    if (spread === 1) return l
    return {
      ...l,
      place: new Map(
        [...l.place].map(([id, p]) => [id, { ...p, x: p.x * spread, y: p.y * spread, r: p.r * spread }]),
      ),
    }
  }, [spread])
  const motion = useMotion()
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
  const pz = usePanZoom(
    full ? Math.min(fit.size, 1500) : fit.size,
    { x: fit.cx, y: fit.cy },
    full ? { min: 0.3, max: 5 } : { min: 0.6, max: 3.2 },
    full ? 'full' : 'embedded',
    motion !== 'minimal',
  )
  const cam = useRef(pz)
  cam.current = pz
  // Glide to the skill chosen; with nothing chosen, start at the keyboard in the middle.
  // biome-ignore lint/correctness/useExhaustiveDependencies: place is fixed for a given spread
  useEffect(() => {
    if (!full) return
    const p = selected ? place.get(selected) : { x: 0, y: 0 }
    if (p) cam.current.flyTo(p.x, p.y, selected ? Math.max(cam.current.k, 1.4) : 1)
  }, [full, selected])
  // One screen pixel in drawing units, so text and glyphs keep a steady size however far it is zoomed.
  const u = Math.max(0.55, pz.upp * 1.0)
  const crowned = new Set(branches.filter((b) => b.crowned).map((b) => b.family))
  const labelFor = hover ?? selected

  return (
    <div
      className={
        full
          ? 'relative h-full w-full overflow-hidden bg-stage-0'
          : 'relative overflow-hidden rounded-md border border-line bg-stage-0'
      }
    >
      <svg
        ref={pz.svg}
        viewBox={pz.viewBox}
        className={`block w-full cursor-grab touch-none select-none active:cursor-grabbing ${full ? 'h-full' : 'h-[640px]'}`}
        role="img"
        aria-label="Skill Tree constellation"
        {...pz.handlers}
      >
        {/* The rings: how far along a skill is. */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <circle
            key={i + 1}
            r={(FIRST_RING + i * RING) * spread}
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
