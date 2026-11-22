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

/**
 * The app's main navigation, on the deepest stage colour (w-sidebar). Page names are in sentence case (decisions.md 10),
 * group names are quiet sentence-case headings (decisions.md 1), and counts are neutral pills so brass stays for the
 * page's one action (decisions.md 6). The current page takes the neutral current state (decisions.md 11).
 */
export function Sidebar({ items, footer, topInset }: SidebarProps) {
  const groups = new Map<string, NavItem[]>()
  for (const item of items) {
    const g = item.group ?? ''
    groups.set(g, [...(groups.get(g) ?? []), item])
  }

  return (
    <nav
      aria-label="Main"
      className="flex h-full w-sidebar shrink-0 flex-col gap-6 overflow-y-auto border-r border-line bg-stage-0 px-3 pb-5"
    >
      <div className={cn('app-drag flex items-center gap-2.5 px-2', topInset ? 'pt-12' : 'pt-5')}>
        <Mark />
        <Wordmark />
      </div>
      <div className="flex flex-col gap-0.5">
        {[...groups].map(([group, list]) => (
          <div key={group || 'main'} className="flex flex-col gap-0.5">
            {group && (
              <div className="px-3 pt-4 pb-1.5 text-body-sm font-semibold text-ink-faint">{group}</div>
            )}
            {list.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === '/' }}
                className="group flex h-9 items-center gap-3 rounded-sm px-3 text-body font-medium text-ink-muted no-underline transition-colors duration-control hover:bg-stage-100 hover:text-ink focus-visible:-outline-offset-2 aria-[current=page]:bg-selected aria-[current=page]:text-ink"
              >
                <Icon name={item.icon} size={18} className="group-aria-[current=page]:text-ink" />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.count ? (
                  <span className="rounded-pill bg-stage-300 px-1.5 text-caption font-semibold text-ink tabular-nums">
                    {item.count}
                    <span className="sr-only"> new</span>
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
