import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface PanelProps {
  eyebrow?: ReactNode
  title?: ReactNode
  actions?: ReactNode
  tone?: 'default' | 'raised' | 'inset'
  className?: string
  children?: ReactNode
}

const TONE = {
  default: 'bg-stage-100',
  raised: 'bg-stage-200 shadow-raised',
  inset: 'bg-stage-0',
}

export function Eyebrow({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('text-label font-semibold text-ink-muted uppercase', className)}>{children}</div>
}

export function Panel({ eyebrow, title, actions, tone = 'default', className, children }: PanelProps) {
  const hasHead = eyebrow || title || actions
  return (
    <section
      className={cn('flex min-w-0 flex-col gap-4 rounded-md border border-line p-6', TONE[tone], className)}
    >
      {hasHead && (
        <header className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            {title && <h3 className="m-0 text-heading font-semibold text-ink">{title}</h3>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  )
}
