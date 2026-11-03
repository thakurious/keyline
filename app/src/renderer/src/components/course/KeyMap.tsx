import { TERRITORIES, type Territory } from '@shared/territory'
import { useEffect, useRef, useState } from 'react'
import { CIRCLE, type KeyId, keyName, parseKey } from '@/engine/theory/key'
import { noteText } from '@/engine/theory/note'
import { cn } from '@/lib/cn'

export interface KeyRegion {
  /** 0 to 1: how much of the key's core set the player has. */
  mastery: number
  open: boolean
  /** Fogged, seen, claimed, fortified or crowned (docs/04 §6). */
  territory?: Territory
}

interface KeyMapProps {
  regions: Record<KeyId, KeyRegion>
  selected?: KeyId
  onSelect: (key: KeyId) => void
  size?: number
}

const C = 260
const RINGS = { major: [250, 172], minor: [166, 96] } as const

function polar(r: number, deg: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180
  return [C + r * Math.cos(a), C + r * Math.sin(a)]
}

/** An annular wedge 30° wide centred on `deg`. */
function wedge(outer: number, inner: number, deg: number): string {
  const [a0, a1] = [deg - 15, deg + 15]
  const [x1, y1] = polar(outer, a0)
  const [x2, y2] = polar(outer, a1)
  const [x3, y3] = polar(inner, a1)
  const [x4, y4] = polar(inner, a0)
  return `M${x1} ${y1} A${outer} ${outer} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${inner} ${inner} 0 0 0 ${x4} ${y4} Z`
}

function fill(region: KeyRegion | undefined): string {
  if (!region?.open) return 'var(--color-stage-100)'
  if (region.territory === 'fogged') return 'var(--color-stage-100)'
  if (region.mastery <= 0) return 'var(--color-stage-200)'
  const mix = Math.round(18 + region.mastery * 72)
  return `color-mix(in oklab, var(--color-brass) ${mix}%, var(--color-stage-200))`
}

function shortName(id: KeyId): string {
  const key = parseKey(id)
  return `${noteText(key.tonic)}${key.mode === 'minor' ? 'm' : ''}`
}

/**
 * The circle of fifths as the course's world map: majors outside, relative minors inside, each region as bright as
 * the player's mastery of its core set. The wedges are drawing only; every key is a real button laid over them.
 */
export function KeyMap({ regions, selected, onSelect, size = 520 }: KeyMapProps) {
  const scale = size / 520
  // A key whose mastery went up since the last look lights up for a moment (claiming it).
  const last = useRef<Record<string, number>>({})
  const [claimed, setClaimed] = useState<string[]>([])
  // Claiming a key sends a light once round the circle.
  const lastState = useRef<Record<string, Territory | undefined>>({})
  const [sweep, setSweep] = useState(false)
  useEffect(() => {
    const rank = (t?: Territory) => TERRITORIES.indexOf(t ?? 'fogged')
    const min = TERRITORIES.indexOf('claimed')
    const rose = Object.entries(regions).some(
      ([id, r]) => id in lastState.current && rank(r.territory) >= min && rank(lastState.current[id]) < min,
    )
    lastState.current = Object.fromEntries(Object.entries(regions).map(([id, r]) => [id, r.territory]))
    if (!rose) return
    setSweep(true)
    const t = window.setTimeout(() => setSweep(false), 2600)
    return () => window.clearTimeout(t)
  }, [regions])
  useEffect(() => {
    const gained = Object.entries(regions)
      .filter(([id, r]) => id in last.current && r.mastery > (last.current[id] ?? 0))
      .map(([id]) => id)
    last.current = Object.fromEntries(Object.entries(regions).map(([id, r]) => [id, r.mastery]))
    if (!gained.length) return
    setClaimed(gained)
    const t = window.setTimeout(() => setClaimed([]), 1200)
    return () => window.clearTimeout(t)
  }, [regions])
  const cells = CIRCLE.flatMap(({ major, minor }, i) => [
    { id: major, deg: i * 30, ring: RINGS.major },
    { id: minor, deg: i * 30, ring: RINGS.minor },
  ])
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 520 520" aria-hidden className="absolute inset-0">
        {cells.map((c, i) => (
          <g
            key={c.id}
            className={cn((sweep || claimed.includes(c.id)) && 'kl-claim')}
            style={sweep ? { animationDelay: `${i * 45}ms` } : undefined}
          >
            <path
              d={wedge(c.ring[0], c.ring[1], c.deg)}
              style={{ fill: fill(regions[c.id]), animationDelay: `${i * 22}ms` }}
              className={cn(
                'kl-rise stroke-stage-50 [stroke-width:3] transition-[fill,opacity] duration-500',
                regions[c.id]?.open && regions[c.id]?.territory === 'fogged' && 'opacity-50',
                regions[c.id]?.territory === 'seen' && 'stroke-brass/60',
                regions[c.id]?.territory === 'fortified' &&
                  '[filter:drop-shadow(0_0_7px_var(--color-brass))]',
                regions[c.id]?.territory === 'crowned' && '[filter:drop-shadow(0_0_10px_var(--color-brass))]',
                c.id === selected && 'stroke-sky [stroke-width:2.5]',
              )}
            />
          </g>
        ))}
        <circle cx={C} cy={C} r={90} className="fill-stage-0 stroke-line" />
      </svg>
      {cells.map((c) => {
        const region = regions[c.id]
        const r = (c.ring[0] + c.ring[1]) / 2
        const [x, y] = polar(r, c.deg)
        const bright = (region?.mastery ?? 0) > 0.55
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect(c.id)}
            aria-pressed={c.id === selected}
            aria-label={`${keyName(parseKey(c.id))}${region?.open ? `, ${region.territory ?? 'fogged'}, ${Math.round((region?.mastery ?? 0) * 100)}% of the core set` : ', locked'}`}
            className={cn(
              'absolute grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-display font-medium',
              c.ring === RINGS.major ? 'text-[20px]' : 'text-[15px]',
              !region?.open ? 'text-ink-faint' : bright ? 'text-on-brass' : 'text-ink',
            )}
            style={{ left: x * scale, top: y * scale }}
          >
            {region?.territory === 'crowned' && (
              <span aria-hidden className="kl-pop absolute -top-1 text-[13px]/none">
                ⚑
              </span>
            )}
            {shortName(c.id)}
          </button>
        )
      })}
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-0.5 text-center">
          <span className="text-label font-semibold text-ink-muted uppercase">Circle of</span>
          <span className="font-display text-[22px] font-medium text-ink italic">fifths</span>
        </div>
      </div>
    </div>
  )
}
