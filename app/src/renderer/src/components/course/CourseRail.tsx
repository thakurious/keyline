import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Icon } from '../ui/Icon'
import { Heading } from '../ui/Panel'
import { ProgressBar } from '../ui/Progress'

export interface RailItem {
  key: string
  title: string
  /** A short mark before the title: the Act number or a path letter. */
  mark?: string
  done: number
  total: number
  selected: boolean
  /** A quiet line under the title, e.g. what a bigger keyboard is needed for. */
  note?: string
  /** A progress bar under the title: for the main Acts, not for every list. */
  bar?: boolean
  onSelect: () => void
}

/**
 * One group of the course's side column: a heading, a line saying what the group is, and the choices as quiet rows (no
 * card each). The chosen row is the neutral selected state with `aria-current` (decisions.md 11); a finished Act shows
 * a success tick next to its count.
 */
export function RailGroup({
  title,
  description,
  items,
  children,
}: {
  title: string
  description?: ReactNode
  items: RailItem[]
  children?: ReactNode
}) {
  return (
    <section className="flex flex-col gap-1">
      <Heading level={2}>{title}</Heading>
      {description && <p className="m-0 mb-1 text-body-sm text-ink-muted text-pretty">{description}</p>}
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {items.map((item) => {
          const complete = item.total > 0 && item.done === item.total
          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={item.onSelect}
                aria-current={item.selected || undefined}
                className={cn(
                  'flex w-full min-w-0 flex-col gap-1.5 rounded-sm border px-3 py-2 text-left transition-colors duration-control',
                  item.selected
                    ? 'border-selected-line bg-selected'
                    : 'border-transparent hover:bg-stage-100',
                )}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 text-body font-semibold text-ink">
                    {item.mark && <span className="mr-2 text-ink-faint tabular-nums">{item.mark}</span>}
                    {item.title}
                  </span>
                  <span className="flex items-center gap-1 text-caption text-ink-muted tabular-nums">
                    {complete && <Icon name="check" size={12} className="text-success" />}
                    {item.done}/{item.total}
                    <span className="sr-only"> complete</span>
                  </span>
                </span>
                {item.bar && (
                  <ProgressBar
                    value={item.done}
                    max={Math.max(1, item.total)}
                    tone={complete ? 'success' : 'brass'}
                  />
                )}
                {item.note && <span className="text-body-sm text-ink-muted">{item.note}</span>}
              </button>
            </li>
          )
        })}
      </ul>
      {children}
    </section>
  )
}
