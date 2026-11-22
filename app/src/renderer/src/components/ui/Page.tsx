import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type PageWidth = 'page' | 'wide' | 'reading'

const WIDTH: Record<PageWidth, string> = {
  page: 'max-w-page',
  wide: 'max-w-wide',
  reading: 'max-w-reading',
}

/**
 * The frame of every page: centred, one of three widths (`page` 1240 by default, `wide` 1360 for grids of objects,
 * `reading` 720 for a column of text), the page gutter, and one gap between sections (gap-section). Put a PageHeader
 * first, then the sections.
 */
export function Page({
  width = 'page',
  className,
  children,
}: {
  width?: PageWidth
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn('mx-auto flex w-full flex-col gap-section px-gutter pt-2 pb-16', WIDTH[width], className)}
    >
      {children}
    </div>
  )
}

interface PageHeaderProps {
  /** The page name, in sentence case; set in Bodoni, the page's first Bodoni use (decisions.md 8). */
  title: string
  intro?: ReactNode
  /** Controls on the right of the title: a view toggle, one secondary action. */
  aside?: ReactNode
  /** A way back above the title: a breadcrumb or a "Back to …" link, always in the same place. */
  breadcrumb?: ReactNode
  /**
   * @deprecated Eyebrows are retired (decisions.md 1). Shown, if given, as a quiet sentence-case line above the title;
   * fold it into the title or the intro instead.
   */
  eyebrow?: ReactNode
}

/** The top of a page: an optional way back, the title, a short intro at reading width, and controls on the right. */
export function PageHeader({ title, intro, aside, breadcrumb, eyebrow }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-3">
      {breadcrumb && <div className="text-body-sm text-ink-muted">{breadcrumb}</div>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-reading min-w-0 flex-col gap-2">
          {eyebrow && <p className="m-0 text-body-sm text-ink-muted">{eyebrow}</p>}
          <h1 className="m-0 font-display text-display-page font-medium text-balance">{title}</h1>
          {intro && <p className="m-0 max-w-measure text-body-lg text-ink-muted text-pretty">{intro}</p>}
        </div>
        {aside}
      </div>
    </header>
  )
}

/**
 * A page in two columns: a side column (`rail`, 240px) and the main one. It stays two columns down to a 1024px window
 * (grid, so the main column never wraps under the rail); below that the rail sits above the main column, where it
 * should be compact (a select, a short list), so the main content is still in the first view (audit S3).
 */
export function TwoColumn({
  rail,
  railLabel,
  side = 'start',
  className,
  children,
}: {
  rail: ReactNode
  /** Names the side column for screen readers, when it is navigation (e.g. "Acts"). */
  railLabel?: string
  /** `end` puts the side column on the right. */
  side?: 'start' | 'end'
  className?: string
  children: ReactNode
}) {
  const railBox = (
    <aside aria-label={railLabel} className={cn('min-w-0', side === 'end' && 'lg:order-last')}>
      {rail}
    </aside>
  )
  return (
    <div
      className={cn(
        'grid grid-cols-1 items-start gap-8',
        side === 'end'
          ? 'lg:grid-cols-[minmax(0,1fr)_var(--container-rail)]'
          : 'lg:grid-cols-[var(--container-rail)_minmax(0,1fr)]',
        className,
      )}
    >
      {railBox}
      <div className="flex min-w-0 flex-col gap-section">{children}</div>
    </div>
  )
}
