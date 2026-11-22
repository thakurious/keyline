import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { Icon } from '../ui/Icon'
import { isCurrent, type NavItem, OCTAVE_BLACK, OCTAVE_WHITE } from './nav'

interface OctaveDockProps {
  items: NavItem[]
  pathname: string
}

/** How the count reads to a screen reader: "3 due" would need the item's own words, so it says "new". */
function Count({ n, className }: { n?: number; className?: string }) {
  if (!n) return null
  return (
    <span
      className={cn(
        'rounded-pill border border-line-control bg-stage-300 px-1.5 text-caption font-semibold text-ink tabular',
        className,
      )}
    >
      {n}
      <span className="sr-only"> new</span>
    </span>
  )
}

/**
 * Octave: one octave of keys along the bottom of the window. The seven white keys are the screens used every day, in
 * order (Alt+1 to Alt+7); the five black keys sit between them and hold the extras. The current screen is the lit ivory
 * key, the way a held key looks in the play view. Every key is a link with its name; the black keys show theirs above the
 * key on hover and on focus. The play view has no shell, so the dock is not there while playing.
 */
export function OctaveDock({ items, pathname }: OctaveDockProps) {
  const by = new Map(items.map((i) => [i.to, i]))
  const white = OCTAVE_WHITE.map((to) => by.get(to)).filter((i): i is NavItem => Boolean(i))
  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-sticky flex justify-center"
    >
      <div className="pointer-events-auto relative rounded-md border border-line bg-stage-0/95 p-3 shadow-raised">
        {/* Key geometry (the same pattern as the on-screen keyboard): a white key is 5.25rem wide, a black key 2.875rem. */}
        <div className="relative flex" style={{ '--key-w': '5.25rem' } as CSSProperties}>
          {white.map((item, i) => {
            const current = isCurrent(pathname, item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-keyshortcuts={`Alt+${i + 1}`}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'group relative flex h-16 w-21 flex-col items-center justify-end gap-1 rounded-b-xs border px-1 pb-1.5 text-caption font-semibold no-underline transition-colors duration-control',
                  current
                    ? 'border-key-ivory bg-key-ivory text-key-ebony'
                    : 'border-line bg-stage-200 text-ink-muted hover:bg-stage-300 hover:text-ink',
                )}
              >
                <Icon name={item.icon} size={18} />
                <span className="max-w-full truncate">{item.label}</span>
                <Count n={item.count} className="absolute top-1 right-1" />
              </Link>
            )
          })}
          {white.map((_, i) => {
            const to = OCTAVE_BLACK[i]
            const item = to ? by.get(to) : undefined
            if (!item || i === white.length - 1) return null
            const current = isCurrent(pathname, item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-label={item.label}
                aria-current={current ? 'page' : undefined}
                style={{ left: `calc(${i + 1} * var(--key-w) - 1.4375rem)` }}
                className={cn(
                  'group absolute top-0 z-lifted grid h-9.5 w-11.5 place-items-center rounded-b-xs border border-t-0 no-underline transition-colors duration-control',
                  current
                    ? 'border-key-ivory bg-key-ivory text-key-ebony'
                    : 'border-line-control bg-stage-0 text-ink-muted hover:text-ink',
                )}
              >
                <Icon name={item.icon} size={17} />
                <Count n={item.count} className="absolute -top-2 -right-2" />
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 rounded-sm border border-line-control bg-stage-300 px-2.5 py-1 text-body-sm whitespace-nowrap text-ink opacity-0 shadow-raised transition-opacity duration-control group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
