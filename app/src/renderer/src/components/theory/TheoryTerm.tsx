import { type ReactNode, useId, useState } from 'react'
import { cn } from '@/lib/cn'
import { Keyboard, type KeyState } from '../music/Keyboard'
import { Icon } from '../ui/Icon'

export interface TheoryTermProps {
  term: string
  /** How to say it aloud: "D minor seven". */
  reads?: string
  /** Two or three sentences in a teacher's voice. */
  definition: string
  keys?: Partial<Record<number, KeyState>>
  low?: number
  high?: number
  /** The chapter that teaches it. */
  chapter?: string
  defaultOpen?: boolean
  children?: ReactNode
}

/** An inline symbol (Dm7, ii7, vii°) that explains itself on hover or keyboard focus. */
export function TheoryTerm({
  term,
  reads,
  definition,
  keys,
  low = 60,
  high = 76,
  chapter,
  defaultOpen = false,
  children,
}: TheoryTermProps) {
  const [open, setOpen] = useState(defaultOpen)
  const tipId = useId()
  const show = () => setOpen(true)
  const hide = () => setOpen(defaultOpen)

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover is a convenience; the button inside opens it on focus
    <span className="relative inline-block" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-describedby={open ? tipId : undefined}
        onFocus={show}
        onBlur={hide}
        className="cursor-help px-px font-mono text-[0.9em] font-semibold text-brass underline decoration-brass/60 decoration-dotted underline-offset-4"
      >
        {children ?? term}
      </button>
      {open && (
        <span
          id={tipId}
          role="tooltip"
          className={cn(
            'absolute top-[calc(100%+10px)] -left-2 z-20 flex w-[280px] flex-col gap-2 rounded-md border border-line-control bg-stage-200 p-3.5 text-left font-sans text-body-sm whitespace-normal text-ink-muted shadow-raised',
          )}
        >
          <span className="flex items-baseline gap-2">
            <span className="font-display text-[24px]/7 font-medium text-ink">{term}</span>
            {reads && <span className="font-display text-[14px] text-ink-muted italic">“{reads}”</span>}
          </span>
          <span className="text-ink">{definition}</span>
          {keys && (
            <Keyboard
              low={low}
              high={high}
              keys={keys}
              labels="active"
              height={64}
              className="overflow-hidden rounded-xs"
            />
          )}
          {chapter && (
            <span className="flex items-center gap-1.5 text-[12px] text-sky">
              <Icon name="book" size={14} />
              {chapter}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
