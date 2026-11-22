import { Link } from '@tanstack/react-router'
import { useRef } from 'react'
import { cn } from '@/lib/cn'
import { useFocusTrap, useLayer } from '@/lib/layers'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { BLURB, isCurrent, type NavItem, STUDIO_BOTTOM, STUDIO_TOP } from './nav'

interface StudioMapProps {
  items: NavItem[]
  pathname: string
  /** What to do next, in words ("2.4, the seven chords of a key"), shown on the Course room. */
  next?: string
  onClose: () => void
}

/**
 * The studio: a plan of every screen. Two rows of rooms either side of a hallway; Today is the foyer and Settings the
 * door at the end. The room with the next step is the one emphasised card (decisions.md 4); the current screen takes the
 * neutral current state (decisions.md 11). It is the "all screens" view for Octave, behind the wordmark.
 */
export function StudioMap({ items, pathname, next, onClose }: StudioMapProps) {
  const box = useRef<HTMLDivElement>(null)
  useLayer(onClose)
  useFocusTrap(box)
  const by = new Map(items.map((i) => [i.to, i]))

  const room = (to: string) => {
    const item = by.get(to)
    if (!item) return null
    const current = isCurrent(pathname, to)
    const lit = to === '/course' && next
    return (
      <Link
        key={to}
        to={to}
        onClick={onClose}
        aria-current={current ? 'page' : undefined}
        className={cn(
          'group relative flex min-h-44 min-w-0 flex-col justify-end gap-1 overflow-hidden rounded-md border p-card no-underline transition-colors duration-control',
          lit ? 'surface-lit border-line-lit' : 'border-line bg-stage-100 hover:bg-stage-200',
          current && 'border-selected-line bg-selected',
        )}
      >
        <Icon
          name={item.icon}
          size={56}
          className={cn('absolute top-3 right-3', lit ? 'text-brass' : 'text-ink-faint')}
        />
        {lit && (
          <span className="mb-2 w-max max-w-full rounded-sm border border-line-control bg-stage-300 px-2 py-0.5 text-caption font-semibold text-sky">
            Next: {next}
          </span>
        )}
        {item.count ? (
          <span className="mb-2 w-max rounded-pill border border-line-control bg-stage-300 px-2.5 text-caption font-semibold text-ink tabular">
            {item.count} new
          </span>
        ) : null}
        <span className="text-heading font-semibold text-ink">{item.label}</span>
        <span className="text-body-sm text-ink-muted">{BLURB[to]}</span>
      </Link>
    )
  }
  const hall = (to: string, align: 'start' | 'end') => {
    const item = by.get(to)
    if (!item) return null
    return (
      <Link
        to={to}
        onClick={onClose}
        aria-current={isCurrent(pathname, to) ? 'page' : undefined}
        className={cn(
          'flex items-center gap-2 rounded-pill px-3 py-1 text-body-sm font-semibold text-ink-muted no-underline hover:text-ink aria-[current=page]:bg-selected aria-[current=page]:text-ink',
          align === 'end' && 'ml-auto',
        )}
      >
        <Icon name={item.icon} size={16} />
        {to === '/' ? 'Today, the foyer' : item.label}
      </Link>
    )
  }

  return (
    <div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label="The studio"
      tabIndex={-1}
      className="fixed inset-0 z-overlay flex flex-col gap-6 overflow-y-auto bg-stage-0 px-gutter py-8 outline-none"
    >
      <div className="mx-auto flex w-full max-w-wide flex-col gap-8">
        <header className="flex items-start justify-between gap-6">
          <div className="flex max-w-reading flex-col gap-2">
            <h2 className="m-0 font-display text-display-page font-medium text-balance">The studio</h2>
            <p className="m-0 text-body-lg text-ink-muted">
              Every screen in one place. Choose a room, or press Ctrl K to type where you want to go.
            </p>
          </div>
          <Button variant="secondary" icon="close" onClick={onClose}>
            Close
          </Button>
        </header>
        <div className="grid grid-cols-6 gap-4">{STUDIO_TOP.map(room)}</div>
        <div className="flex items-center rounded-pill border border-line-soft bg-stage-0 px-3 py-1">
          {hall('/', 'start')}
          {hall('/settings', 'end')}
        </div>
        <div className="grid grid-cols-6 gap-4">{STUDIO_BOTTOM.map(room)}</div>
      </div>
    </div>
  )
}
