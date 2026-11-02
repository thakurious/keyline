import { Fragment } from 'react'
import { cn } from '@/lib/cn'
import { TIER_LABEL, type Tier } from './rewards'

export function tierOf(value: number | undefined): Tier {
  if (!value || value <= 0) return 'none'
  if (value < 0.5) return 'bronze'
  if (value < 0.8) return 'silver'
  if (value < 1) return 'gold'
  return 'platinum'
}

function cellColor(value: number): string {
  const mix = Math.round(18 + Math.min(1, value) * 82)
  return `color-mix(in oklab, var(--color-brass) ${mix}%, var(--color-stage-200))`
}

interface MasteryHeatmapProps {
  rows: string[]
  cols: string[]
  /** rows × cols, each 0 to 1. */
  values: number[][]
  legend?: boolean
}

/** Mastery by key and chord. One hue from faint to full; platinum adds a ring. */
export function MasteryHeatmap({ rows, cols, values, legend = true }: MasteryHeatmapProps) {
  return (
    <div>
      <div
        className="grid gap-[3px] font-mono text-[11px]/[14px] font-medium text-ink-muted"
        style={{ gridTemplateColumns: `auto repeat(${cols.length}, minmax(22px, 1fr))` }}
      >
        <span />
        {cols.map((c) => (
          <span key={c} className="pb-1 text-center">
            {c}
          </span>
        ))}
        {rows.map((r, ri) => (
          <Fragment key={r}>
            <span className="flex items-center pr-2 text-ink">{r}</span>
            {cols.map((c, ci) => {
              const v = values[ri]?.[ci] ?? 0
              const tier = tierOf(v)
              return (
                <span
                  key={`${r}-${c}`}
                  title={`${r} ${c}: ${TIER_LABEL[tier]}`}
                  className={cn(
                    'kl-rise h-[26px] rounded-xs',
                    tier === 'none' && 'bg-stage-200 shadow-[inset_0_0_0_1px_var(--color-line)]',
                    tier === 'platinum' && 'shadow-[inset_0_0_0_2px_var(--color-tier-platinum)]',
                  )}
                  style={{
                    animationDelay: `${Math.min((ri + ci) * 14, 400)}ms`,
                    ...(tier === 'none' ? {} : { background: cellColor(v) }),
                  }}
                />
              )
            })}
          </Fragment>
        ))}
      </div>
      {legend && (
        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium text-ink-muted">
          {(['none', 'bronze', 'silver', 'gold', 'platinum'] as const).map((t) => (
            <Fragment key={t}>
              <span
                className={cn(
                  'h-3 w-[18px] rounded-xs',
                  t === 'none' && 'bg-stage-200 shadow-[inset_0_0_0_1px_var(--color-line)]',
                  t === 'platinum' && 'shadow-[inset_0_0_0_2px_var(--color-tier-platinum)]',
                )}
                style={
                  t === 'none'
                    ? undefined
                    : { background: cellColor({ bronze: 0.27, silver: 0.63, gold: 0.9, platinum: 1 }[t]) }
                }
              />
              <span className="mr-2">{TIER_LABEL[t]}</span>
            </Fragment>
          ))}
        </div>
      )}
    </div>
  )
}
