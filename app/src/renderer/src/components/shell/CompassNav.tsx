import { Link } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { cn } from '@/lib/cn'
import { Icon } from '../ui/Icon'
import { Popover } from '../ui/Popover'
import { BLURB, COMPASS, type CompassGroup, isCurrent, type NavItem } from './nav'

interface CompassNavProps {
  items: NavItem[]
  pathname: string
}

const HEADING =
  'app-no-drag flex h-8 items-center gap-1.5 rounded-pill px-4 text-body font-medium text-ink-muted no-underline transition-colors duration-control hover:bg-stage-200 hover:text-ink aria-[current=page]:bg-selected aria-[current=page]:text-ink aria-expanded:bg-stage-200 aria-expanded:text-ink'

/**
 * Compass: four headings in the middle of the top bar. Today and Practice go straight to their screen; Learn, Create and
 * You open a short menu that says what each screen is for. A heading is the current one while any of its screens is
 * open. The menus are pop-overs: Escape or a click elsewhere closes them, and focus returns to the heading.
 */
export function CompassNav({ items, pathname }: CompassNavProps) {
  const by = new Map(items.map((i) => [i.to, i]))
  const [open, setOpen] = useState<string>()
  const close = useCallback(() => setOpen(undefined), [])

  const inside = (g: CompassGroup) =>
    g.to ? isCurrent(pathname, g.to) : (g.items ?? []).some((to) => isCurrent(pathname, to))

  return (
    <nav aria-label="Main" className="flex items-center gap-1 rounded-pill border border-line bg-stage-0 p-1">
      {COMPASS.map((g) =>
        g.to ? (
          <Link key={g.label} to={g.to} aria-current={inside(g) ? 'page' : undefined} className={HEADING}>
            {g.label}
          </Link>
        ) : (
          <div key={g.label} className="relative">
            <button
              type="button"
              aria-expanded={open === g.label}
              aria-haspopup="dialog"
              aria-current={inside(g) ? 'page' : undefined}
              onClick={() => setOpen(open === g.label ? undefined : g.label)}
              className={HEADING}
            >
              {g.label}
              <Icon name="chevronDown" size={14} />
            </button>
            <Popover
              open={open === g.label}
              onClose={close}
              label={g.label}
              align="start"
              className="w-dialog"
            >
              <ul className="m-0 grid list-none grid-cols-1 gap-0.5 p-0">
                {(g.items ?? []).map((to) => {
                  const item = by.get(to)
                  if (!item) return null
                  return (
                    <li key={to}>
                      <Link
                        to={to}
                        onClick={close}
                        aria-current={isCurrent(pathname, to) ? 'page' : undefined}
                        className={cn(
                          'flex items-start gap-3 rounded-sm p-3 no-underline hover:bg-stage-200 aria-[current=page]:bg-selected',
                        )}
                      >
                        <span className="grid size-8.5 shrink-0 place-items-center rounded-sm border border-line bg-stage-200 text-ink-muted">
                          <Icon name={item.icon} size={18} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="flex items-center gap-2 font-semibold text-ink">
                            {item.label}
                            {item.count ? (
                              <span className="rounded-pill border border-line-control bg-stage-300 px-1.5 text-caption font-semibold tabular">
                                {item.count}
                                <span className="sr-only"> new</span>
                              </span>
                            ) : null}
                          </span>
                          <span className="text-body-sm text-ink-muted">{BLURB[to]}</span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </Popover>
          </div>
        ),
      )}
    </nav>
  )
}
