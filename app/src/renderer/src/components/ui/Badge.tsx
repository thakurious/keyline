import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Icon, type IconName } from './Icon'

export type BadgeTone = 'neutral' | 'brass' | 'sky' | 'success' | 'warning' | 'danger'

const TONE: Record<BadgeTone, string> = {
  neutral: 'border-line bg-stage-200 text-ink-muted',
  brass: 'border-brass/35 bg-brass/14 text-brass',
  sky: 'border-sky/35 bg-sky/14 text-sky',
  success: 'border-success/35 bg-success/14 text-success',
  warning: 'border-warning/35 bg-warning/14 text-warning',
  danger: 'border-danger/35 bg-danger/14 text-danger',
}

interface BadgeProps {
  tone?: BadgeTone
  icon?: IconName
  className?: string
  children: ReactNode
}

/**
 * A short state or fact on an object, in sentence case ("C major", "Not open yet", "Worn"); capitals only for
 * abbreviations written that way (MIDI, BPM, XP). Feedback tones (success, warning, danger) mean feedback only; a
 * difficulty or a size is neutral with words (decisions.md 1, 11).
 */
export function Badge({ tone = 'neutral', icon, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-5.5 items-center gap-1 whitespace-nowrap rounded-pill border px-2 text-caption font-semibold tabular-nums',
        TONE[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} size={12} />}
      {children}
    </span>
  )
}
