import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Icon, type IconName } from '../ui/Icon'
import { Mark, Wordmark } from './Brand'

export interface NavItem {
  to: string
  label: string
  icon: IconName
  group?: string
  count?: number
}

interface SidebarProps {
  items: NavItem[]
  footer?: ReactNode
  /** Extra space at the top for the macOS window buttons. */
  topInset?: boolean
}

/** The app's main navigation. Fixed 232px wide, on the deepest stage colour. */
export function Sidebar({ items, footer, topInset }: SidebarProps) {
  const groups = new Map<string, NavItem[]>()
  for (const item of items) {
    const g = item.group ?? ''
    groups.set(g, [...(groups.get(g) ?? []), item])
  }

  return (
    <nav
      aria-label="Main"
      className="flex h-full w-[232px] shrink-0 flex-col gap-6 border-r border-line bg-stage-0 px-3 pb-5"
    >
      <div className={cn('app-drag flex items-center gap-2.5 px-2', topInset ? 'pt-12' : 'pt-5')}>
        <Mark />
        <Wordmark />
      </div>
      <div className="flex flex-col gap-0.5">
        {[...groups].map(([group, list]) => (
          <div key={group || 'main'} className="flex flex-col gap-0.5">
            {group && (
              <div className="px-3 pt-4 pb-2 text-label font-semibold text-ink-faint uppercase">{group}</div>
            )}
            {list.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === '/' }}
                className="group flex h-9 items-center gap-3 rounded-sm px-3 text-[14px] font-medium text-ink-muted no-underline hover:bg-stage-100 hover:text-ink focus-visible:-outline-offset-2 aria-[current=page]:bg-stage-200 aria-[current=page]:text-ink"
              >
                <Icon name={item.icon} size={18} className="group-aria-[current=page]:text-brass" />
                <span className="flex-1">{item.label}</span>
                {item.count ? (
                  <span className="rounded-full bg-brass px-1.5 py-px font-mono text-[11px] font-medium text-on-brass">
                    {item.count}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        ))}
      </div>
      {footer && <div className="mt-auto flex flex-col gap-3 px-2">{footer}</div>}
    </nav>
  )
}
