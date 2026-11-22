import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Tick } from './Tick'

/** A small trend line; nothing at all when there is no trend to show (fewer than two points, or every one zero). */
function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2 || data.every((v) => v === 0)) return null
  const min = Math.min(...data)
  const span = Math.max(...data) - min || 1
  const points = data
    .map(
      (v, i) => `${((i / (data.length - 1)) * 100).toFixed(2)},${(30 - ((v - min) / span) * 26).toFixed(2)}`,
    )
    .join(' ')
  return (
    <svg className="block h-8 w-full" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden>
      <polygon points={`0,32 ${points} 100,32`} className="fill-ink/8" />
      <polyline
        points={points}
        className="fill-none stroke-ink-muted [stroke-width:1.5] [vector-effect:non-scaling-stroke]"
      />
    </svg>
  )
}

interface StatTileProps {
  label: string
  value: ReactNode
  unit?: string
  /** A string starting with "-" is shown as a drop. */
  delta?: string
  trend?: number[]
  /**
   * Plex Mono figures, for results statistics the player compares after a session (decisions.md 3). Everywhere else the
   * figure is Hanken with tabular figures.
   */
  mono?: boolean
  className?: string
}

/** One figure with its name, and an optional change and trend. A word unit is kept on the figure's line. */
export function StatTile({ label, value, unit, delta, trend, mono, className }: StatTileProps) {
  const up = delta !== undefined && !delta.startsWith('-')
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-2 rounded-md border border-line bg-stage-100 p-card',
        className,
      )}
    >
      <div className="text-body-sm font-semibold text-ink-muted">{label}</div>
      <div className="flex items-baseline justify-between gap-2">
        <div
          className={cn(
            'whitespace-nowrap text-data-xl tracking-[-0.02em] text-ink tabular-nums',
            mono ? 'font-mono font-medium' : 'font-semibold',
          )}
        >
          {typeof value === 'number' ? <Tick value={value} /> : value}
          {unit && <span className="text-body-lg font-medium text-ink-muted">{`\u00a0${unit}`}</span>}
        </div>
        {delta && (
          <span
            className={cn(
              'text-caption font-medium tabular-nums',
              mono && 'font-mono',
              up ? 'text-success' : 'text-danger',
            )}
          >
            {delta}
          </span>
        )}
      </div>
      {trend && <Sparkline data={trend} />}
    </div>
  )
}
