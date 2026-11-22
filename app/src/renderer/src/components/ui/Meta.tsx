import { Fragment, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * Short metadata about one object on one muted line: at most three short facts ("2.4 · 14 min"), separated by a middle
 * dot that screen readers hear as a comma (decisions.md 2). Empty items are dropped. Never for a heading, and never to join a fact
 * to an explanation: write that as a sentence, or put the explanation on its own line.
 */
export function Meta({
  items,
  className,
}: {
  /** One to three short facts. More than three is a mistake: only the first three are shown. */
  items: (ReactNode | false | null | undefined)[]
  className?: string
}) {
  const shown = items.filter((item) => item !== false && item !== null && item !== undefined && item !== '')
  if (import.meta.env.DEV && shown.length > 3)
    console.warn('Meta: at most three facts on one line (decisions.md 2)', shown)
  if (!shown.length) return null
  return (
    <span
      className={cn(
        'inline-flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-body-sm text-ink-muted tabular-nums',
        className,
      )}
    >
      {shown.slice(0, 3).map((item, i) => (
        // Facts are short, positional and never reordered.
        // biome-ignore lint/suspicious/noArrayIndexKey: the position is the identity here
        <Fragment key={i}>
          {i > 0 && (
            <>
              <span aria-hidden className="text-ink-faint">
                ·
              </span>
              <span className="sr-only">, </span>
            </>
          )}
          <span className="whitespace-nowrap">{item}</span>
        </Fragment>
      ))}
    </span>
  )
}
