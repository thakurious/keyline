import { type ReactNode, useState } from 'react'
import { cn } from '@/lib/cn'
import { Icon, type IconName } from '../ui/Icon'

export type CalloutKind = 'summary' | 'keys' | 'orchestra' | 'warning' | 'example' | 'prereq' | 'later'

// Each kind maps to a callout used in the source theory vaults.
const KIND: Record<CalloutKind, { icon: IconName; title: string; collapsible?: boolean; tone: string }> = {
  summary: { icon: 'sparkle', title: 'Where we’re going', tone: 'var(--color-brass)' },
  keys: { icon: 'piano', title: 'At the keyboard', tone: 'var(--color-sky)' },
  orchestra: { icon: 'layers', title: 'In the orchestra', tone: 'var(--color-note-seventh)' },
  warning: { icon: 'lock', title: 'Watch out', tone: 'var(--color-warning)' },
  example: { icon: 'note', title: 'Example', tone: 'var(--color-note-fifth)' },
  prereq: { icon: 'book', title: 'Builds on', collapsible: true, tone: 'var(--color-ink-muted)' },
  later: {
    icon: 'chevronRight',
    title: 'Mentions things that come later',
    collapsible: true,
    tone: 'var(--color-ink-muted)',
  },
}

interface CalloutProps {
  kind?: CalloutKind
  title?: string
  collapsible?: boolean
  defaultOpen?: boolean
  children: ReactNode
}

export function Callout({ kind = 'summary', title, collapsible, defaultOpen, children }: CalloutProps) {
  const def = KIND[kind]
  const canCollapse = collapsible ?? Boolean(def.collapsible)
  const [open, setOpen] = useState(defaultOpen ?? !canCollapse)
  const shown = !canCollapse || open
  const neutral = kind === 'prereq' || kind === 'later'

  const head = (
    <>
      <Icon name={def.icon} size={16} />
      <span className="flex-1">{title ?? def.title}</span>
      {canCollapse && (
        <Icon name="chevronDown" size={16} className={cn('transition-transform', open && 'rotate-180')} />
      )}
    </>
  )
  const headClass = cn(
    'flex w-full items-center gap-2 px-4 pt-3 text-left text-label font-semibold text-(--tone) uppercase',
    canCollapse && !open && 'pb-3',
  )

  return (
    <aside
      className={cn(
        'overflow-hidden rounded-md border',
        neutral
          ? 'border-line bg-stage-100'
          : 'border-[color-mix(in_oklab,var(--tone)_28%,var(--color-line))] bg-[color-mix(in_oklab,var(--tone)_7%,var(--color-stage-100))]',
      )}
      style={{ '--tone': def.tone } as React.CSSProperties}
    >
      {canCollapse ? (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={headClass}>
          {head}
        </button>
      ) : (
        <div className={headClass}>{head}</div>
      )}
      {shown && (
        <div
          className={cn(
            'px-4 pt-2 pb-3.5 text-ink',
            kind === 'summary' ? 'font-display text-[19px]/7 italic' : 'text-[15px]/6',
          )}
        >
          {children}
        </div>
      )}
    </aside>
  )
}
