import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type PanelTone = 'default' | 'raised' | 'inset' | 'lit'
export type HeadingLevel = 2 | 3 | 4

interface PanelProps {
  /**
   * @deprecated Eyebrows are retired (decisions.md 1). Without a `title` it is used as the heading; with one it is shown
   * as a quiet sentence-case line above it. Prefer `title`, and delete a label that repeats it.
   */
  eyebrow?: ReactNode
  title?: ReactNode
  /** A short muted line under the title: one fact or a sentence, not a label. */
  description?: ReactNode
  actions?: ReactNode
  /**
   * `default` a card on the stage; `inset` a well (a preview, a figure); `raised` something floating; `lit` the one
   * emphasised card on a screen, the thing to do here (decisions.md 4).
   */
  tone?: PanelTone
  /** The heading level for the title; h2 by default, h3 for a panel inside a titled section. */
  level?: HeadingLevel
  /** The neutral selected or current state (decisions.md 11). Also set aria-current or aria-pressed on the control. */
  selected?: boolean
  className?: string
  children?: ReactNode
}

const TONE: Record<PanelTone, string> = {
  default: 'border-line bg-stage-100',
  raised: 'border-line bg-stage-200 shadow-raised',
  inset: 'border-line bg-stage-0',
  lit: 'surface-lit border-line-lit',
}

/**
 * @deprecated Eyebrows are retired (decisions.md 1). Renders a small sentence-case label, with no capitals or tracking;
 * prefer a `Heading` or deleting the label.
 */
export function Eyebrow({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('text-body-sm font-semibold text-ink-muted', className)}>{children}</div>
}

/** A sentence-case section or card heading in the interface face (`ui-heading`), at the level the page needs. */
export function Heading({
  level = 2,
  size = 'heading',
  className,
  id,
  children,
}: {
  level?: HeadingLevel
  /** `heading` 16/22 for a card; `heading-lg` 18/24 for a section on the stage; `title` 20/26 for a page section. */
  size?: 'heading' | 'heading-lg' | 'title'
  className?: string
  id?: string
  children: ReactNode
}) {
  const Tag = `h${level}` as const
  return (
    <Tag
      id={id}
      className={cn(
        'm-0 font-semibold text-balance text-ink',
        size === 'title' ? 'text-title' : size === 'heading-lg' ? 'text-heading-lg' : 'text-heading',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

/** One bounded object the player acts on as a whole, a well, or the one lit card on a screen (decisions.md 4). */
export function Panel({
  eyebrow,
  title,
  description,
  actions,
  tone = 'default',
  level = 2,
  selected,
  className,
  children,
}: PanelProps) {
  const heading = title ?? eyebrow
  const context = title ? eyebrow : undefined
  const hasHead = heading || actions || description
  return (
    <section
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-md border p-panel',
        TONE[tone],
        selected && 'border-selected-line bg-selected',
        className,
      )}
    >
      {hasHead && (
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            {context && <p className="m-0 text-body-sm text-ink-muted">{context}</p>}
            {heading && <Heading level={level}>{heading}</Heading>}
            {description && <p className="m-0 text-body-sm text-ink-muted text-pretty">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  )
}

/**
 * A page section on the stage, not in a box: a heading, an optional line under it, actions on the right, then the
 * content. Sections are separated by space (the page's gap-section); add `divided` for a line-soft rule above it where
 * two sections would otherwise run together.
 */
export function Section({
  title,
  description,
  actions,
  level = 2,
  divided,
  id,
  className,
  children,
}: {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  level?: HeadingLevel
  divided?: boolean
  id?: string
  className?: string
  children?: ReactNode
}) {
  return (
    <section
      id={id}
      className={cn('flex min-w-0 flex-col gap-4', divided && 'border-t border-line-soft pt-6', className)}
    >
      {(title || actions || description) && (
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            {title && (
              <Heading level={level} size="heading-lg">
                {title}
              </Heading>
            )}
            {description && (
              <p className="m-0 max-w-measure text-body text-ink-muted text-pretty">{description}</p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  )
}

/**
 * A list of like things as rows separated by dividers, not a card per row (decisions.md 4). Put `Row`s inside, or any
 * `li` elements. `boxed` puts the whole list in one bordered well, for a list that is itself one object.
 */
export function RowList({
  label,
  boxed,
  className,
  children,
}: {
  /** The accessible name of the list, when no heading right above it names it. */
  label?: string
  boxed?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <ul
      aria-label={label}
      className={cn(
        'm-0 flex list-none flex-col divide-y divide-line-soft p-0',
        boxed && 'rounded-md border border-line bg-stage-100 px-card',
        className,
      )}
    >
      {children}
    </ul>
  )
}

/**
 * One row of a RowList: a leading mark (an icon, a number, a state), the main text, a muted line under it, and the
 * row's own actions or figures on the right. `selected` gives the neutral current state (decisions.md 11).
 */
export function Row({
  lead,
  title,
  description,
  trail,
  selected,
  dim,
  className,
  children,
}: {
  lead?: ReactNode
  title?: ReactNode
  description?: ReactNode
  trail?: ReactNode
  selected?: boolean
  /** Not open yet: the row is muted but stays readable. */
  dim?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <li
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'flex min-w-0 items-center gap-3 py-3',
        selected && '-mx-card rounded-sm bg-selected px-card',
        className,
      )}
    >
      {lead && <span className={cn('flex shrink-0 items-center', dim && 'opacity-60')}>{lead}</span>}
      <div className={cn('flex min-w-0 flex-1 flex-col gap-0.5', dim && 'text-ink-muted')}>
        {title && <div className="min-w-0 font-semibold text-ink">{title}</div>}
        {description && <div className="min-w-0 text-body-sm text-ink-muted">{description}</div>}
        {children}
      </div>
      {trail && <div className="flex shrink-0 items-center gap-2">{trail}</div>}
    </li>
  )
}
