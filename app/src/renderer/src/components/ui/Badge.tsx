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

export function Badge({ tone = 'neutral', icon, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-[22px] items-center gap-1 whitespace-nowrap rounded-full border px-2 text-label font-semibold uppercase',
        TONE[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} size={12} />}
      {children}
    </span>
  )
}
