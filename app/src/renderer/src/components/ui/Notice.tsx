import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Icon, type IconName } from './Icon'

export type NoticeTone = 'guidance' | 'warning' | 'danger'

const TONE: Record<NoticeTone, { box: string; icon: string; name: IconName }> = {
  guidance: { box: 'border-sky/40 bg-stage-100', icon: 'text-sky', name: 'info' },
  warning: { box: 'border-warning/45 bg-stage-100', icon: 'text-warning', name: 'alert' },
  danger: { box: 'border-danger/60 bg-danger/10', icon: 'text-danger', name: 'alert' },
}

/**
 * A notice across the top of a page or section: what is happening and the next step, with at most one action (a
 * secondary button or link; the page keeps its one brass action). Guidance is sky ("go here"), warning and danger mean
 * what they say. Read out politely, or at once for danger.
 */
export function Notice({
  tone = 'guidance',
  icon,
  action,
  className,
  children,
}: {
  tone?: NoticeTone
  /** Replaces the tone's icon, e.g. a keyboard for a setup notice. */
  icon?: IconName
  /** One action: a `Button` or a `Link` styled with `buttonClass('secondary')`. */
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  const t = TONE[tone]
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-3 rounded-md border px-5 py-4',
        t.box,
        className,
      )}
    >
      <Icon name={icon ?? t.name} size={20} className={t.icon} />
      <div className="min-w-0 flex-1 basis-64 text-body-lg text-pretty">{children}</div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  )
}
