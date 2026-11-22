import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { useBecame, useIncrease } from '@/lib/motion'

export type ProgressTone = 'brass' | 'sky' | 'success' | 'warning'

const FILL: Record<ProgressTone, string> = {
  brass: 'bg-brass',
  sky: 'bg-sky',
  success: 'bg-success',
  warning: 'bg-warning',
}

function clampPct(value: number, max: number): number {
  return Math.max(0, Math.min(100, (value / max) * 100))
}

interface ProgressBarProps {
  value: number
  max?: number
  label?: ReactNode
  showValue?: boolean
  /** Replaces the default percentage, e.g. "18 / 30 min". */
  valueText?: string
  tone?: ProgressTone
  /** Plex Mono for the value, on the play surface only (decisions.md 3); Hanken with tabular figures otherwise. */
  mono?: boolean
  /** A fill colour from the tokens that no tone covers, e.g. a mastery tier (`TIER_COLOR`). Overrides `tone`. */
  color?: string
  className?: string
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showValue,
  valueText,
  tone = 'brass',
  mono,
  color,
  className,
}: ProgressBarProps) {
  const pct = clampPct(value, max)
  const rising = useIncrease(value)
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {(label || showValue) && (
        <div className="flex justify-between gap-2 text-body-sm text-ink-muted">
          <span>{label}</span>
          {showValue && (
            <span className={cn('whitespace-nowrap text-caption text-ink tabular-nums', mono && 'font-mono')}>
              {valueText ?? `${Math.round(pct)}%`}
            </span>
          )}
        </div>
      )}
      <div
        className="h-1.5 overflow-hidden rounded-pill bg-stage-300"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={typeof label === 'string' ? label : undefined}
      >
        <div
          className={cn(
            'relative h-full overflow-hidden rounded-pill transition-[width] duration-fill ease-out',
            FILL[tone],
            rising && 'kl-shine',
          )}
          style={{ width: `${pct}%`, ...(color ? { background: color } : {}) }}
        />
      </div>
    </div>
  )
}

interface ProgressRingProps {
  value: number
  max?: number
  label?: string
  valueText?: string
  size?: number
  stroke?: number
  className?: string
}

export function ProgressRing({
  value,
  max = 100,
  label,
  valueText,
  size = 120,
  stroke = 8,
  className,
}: ProgressRingProps) {
  const r = (size - stroke) / 2
  const circumference = 2 * Math.PI * r
  const fraction = clampPct(value, max) / 100
  const done = fraction >= 1
  const closed = useBecame(done)
  const text = valueText ?? `${Math.round(fraction * 100)}%`
  return (
    <div
      className={cn(
        'relative inline-grid shrink-0 place-items-center rounded-full',
        closed && 'kl-glow',
        className,
      )}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label ?? 'Progress'}: ${text}`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          className="fill-none stroke-stage-300"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          strokeLinecap="round"
          className={cn(
            'fill-none transition-[stroke-dashoffset] duration-fill ease-out',
            done ? 'stroke-success' : 'stroke-brass',
          )}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <div className="text-display-sm font-semibold text-ink tabular-nums">{text}</div>
        {label && <div className="text-caption font-medium text-ink-muted">{label}</div>}
      </div>
    </div>
  )
}
