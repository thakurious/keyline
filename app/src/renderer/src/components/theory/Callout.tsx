import { type ReactNode, useState } from 'react'
import { cn } from '@/lib/cn'
import { Icon, type IconName } from '../ui/Icon'

export type CalloutKind = 'summary' | 'keys' | 'orchestra' | 'warning' | 'example' | 'prereq' | 'later'

// Each kind maps to a callout used in the source theory vaults. Every callout sits on one neutral surface with a muted
// label and its own icon: the chord-tone colours mean chord tones in these chapters, so they never colour a callout.
// Only two kinds take a colour, and for what the colour means: sky for "at the keyboard" (go and play), warning for
// "watch out" (audit S29).
const KIND: Record<CalloutKind, { icon: IconName; title: string; collapsible?: boolean; tone?: string }> = {
  summary: { icon: 'sparkle', title: 'Where we’re going' },
  keys: { icon: 'piano', title: 'At the keyboard', tone: 'var(--color-sky)' },
  orchestra: { icon: 'layers', title: 'In the orchestra' },
  warning: { icon: 'alert', title: 'Watch out', tone: 'var(--color-warning)' },
  example: { icon: 'note', title: 'Example' },
  prereq: { icon: 'book', title: 'Builds on', collapsible: true },
  later: { icon: 'chevronRight', title: 'Mentions things that come later', collapsible: true },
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

  const head = (
    <>
      <Icon name={def.icon} size={16} />
      <span className="flex-1">{title ?? def.title}</span>
      {canCollapse && (
        <Icon
          name="chevronDown"
          size={16}
          className={cn('transition-transform duration-control', open && 'rotate-180')}
        />
      )}
    </>
  )
  const headClass = cn(
    'flex w-full items-center gap-2 px-4 pt-3 text-left text-body-sm font-semibold',
    def.tone ? 'text-(--tone)' : 'text-ink-muted',
    canCollapse && !open && 'pb-3',
  )

  return (
    <aside
      className={cn(
        'overflow-hidden rounded-md border bg-stage-100',
        def.tone ? 'border-[color-mix(in_oklab,var(--tone)_35%,var(--color-line))]' : 'border-line',
      )}
      style={def.tone ? ({ '--tone': def.tone } as React.CSSProperties) : undefined}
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
            kind === 'summary' ? 'font-display text-lede italic' : 'text-body-lg leading-6',
          )}
        >
          {children}
        </div>
      )}
    </aside>
  )
}
