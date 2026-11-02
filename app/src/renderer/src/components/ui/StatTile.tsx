import type { ReactNode } from 'react'
import { Tick } from '@/components/game/reveal'
import { cn } from '@/lib/cn'

function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return null
  const min = Math.min(...data)
  const span = Math.max(...data) - min || 1
  const points = data
    .map(
      (v, i) => `${((i / (data.length - 1)) * 100).toFixed(2)},${(30 - ((v - min) / span) * 26).toFixed(2)}`,
    )
    .join(' ')
  return (
    <svg className="block h-8 w-full" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden>
      <polygon points={`0,32 ${points} 100,32`} className="fill-brass/16" />
      <polyline
        points={points}
        className="fill-none stroke-brass [stroke-width:1.5] [vector-effect:non-scaling-stroke]"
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
  className?: string
}

export function StatTile({ label, value, unit, delta, trend, className }: StatTileProps) {
  const up = delta !== undefined && !delta.startsWith('-')
  return (
    <div
      className={cn('flex min-w-0 flex-col gap-2 rounded-md border border-line bg-stage-100 p-4', className)}
    >
      <div className="text-label font-semibold text-ink-muted uppercase">{label}</div>
      <div className="flex items-baseline justify-between gap-2">
        <div className="font-mono text-data-xl font-medium tracking-[-0.02em] text-ink tabular">
          {typeof value === 'number' ? <Tick value={value} /> : value}
          {unit && <span className="ml-0.5 text-[15px] text-ink-muted">{unit}</span>}
        </div>
        {delta && (
          <span className={cn('font-mono text-[12px] font-medium', up ? 'text-success' : 'text-danger')}>
            {delta}
          </span>
        )}
      </div>
      {trend && <Sparkline data={trend} />}
    </div>
  )
}
