import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { useLayer } from '@/lib/layers'
import { Keyboard, type KeyState } from '../music/Keyboard'
import { Icon } from '../ui/Icon'

export interface TheoryTermProps {
  term: string
  /** How to say it aloud: "D minor seven". */
  reads?: string
  /** Two or three sentences in a teacher's voice. */
  definition: ReactNode
  keys?: Partial<Record<number, KeyState>>
  low?: number
  high?: number
  /** The chapter that teaches it. */
  chapter?: ReactNode
  defaultOpen?: boolean
  /** `subtle` keeps the surrounding font and colour, for large labels like the chord readout. */
  variant?: 'inline' | 'subtle'
  children?: ReactNode
}

const WIDTH = 280
/** Time to move the pointer from the term into its pop-up (to follow the chapter link) before it closes. */
const CLOSE_DELAY = 150

/**
 * An inline symbol (Dm7, ii7, vii°) that explains itself on hover or keyboard focus. The pop-up is drawn over the page
 * rather than inside it, so a scrolling table or the play view's overlay can't clip it.
 */
export function TheoryTerm({
  term,
  reads,
  definition,
  keys,
  low = 60,
  high = 76,
  chapter,
  defaultOpen = false,
  variant = 'inline',
  children,
}: TheoryTermProps) {
  const [open, setOpen] = useState(defaultOpen)
  const [style, setStyle] = useState<CSSProperties>()
  const anchor = useRef<HTMLButtonElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const tipId = useId()
  const show = () => {
    window.clearTimeout(timer.current)
    setOpen(true)
  }
  const hide = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(defaultOpen), CLOSE_DELAY)
  }

  // Below the term, or above it when there isn't room, and never off the side of the window.
  useLayoutEffect(() => {
    if (!open) return
    const r = anchor.current?.getBoundingClientRect()
    if (!r) return
    const left = Math.min(Math.max(8, r.left - 8), window.innerWidth - WIDTH - 8)
    const above = r.bottom + 320 > window.innerHeight && r.top > 320
    setStyle(
      above
        ? { left, bottom: window.innerHeight - r.top + 10, width: WIDTH }
        : { left, top: r.bottom + 10, width: WIDTH },
    )
  }, [open])

  // Scrolling moves the term away from its pop-up, so close it.
  useEffect(() => {
    if (!open || defaultOpen) return
    const close = () => setOpen(false)
    window.addEventListener('scroll', close, true)
    return () => window.removeEventListener('scroll', close, true)
  }, [open, defaultOpen])

  useEffect(() => () => window.clearTimeout(timer.current), [])
  // Escape closes the pop-up and leaves focus on the term.
  useLayer(() => setOpen(false), open && !defaultOpen)

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover is a convenience; the button inside opens it on focus
    <span className="inline-block" onMouseEnter={show} onMouseLeave={hide}>
      <button
        ref={anchor}
        type="button"
        aria-describedby={open ? tipId : undefined}
        onFocus={show}
        onBlur={hide}
        className={
          variant === 'subtle'
            ? 'cursor-help underline decoration-current/30 decoration-dotted underline-offset-[0.2em]'
            : // Marked like a link, in the colour of guidance (decisions.md 12): Hanken with tabular figures.
              'cursor-help px-px font-sans font-semibold text-sky tabular-nums underline decoration-sky/60 decoration-dotted underline-offset-4'
        }
      >
        {children ?? term}
      </button>
      {open &&
        style &&
        createPortal(
          <span
            id={tipId}
            role="tooltip"
            style={style}
            onMouseEnter={show}
            onMouseLeave={hide}
            className="fixed z-popover flex flex-col gap-2 rounded-md border border-line-control bg-stage-200 p-3.5 text-left font-sans text-body-sm whitespace-normal text-ink-muted shadow-raised"
          >
            <span className="flex items-baseline gap-2">
              <span className="text-title font-semibold text-ink tabular-nums">{term}</span>
              {reads && <span className="text-body-sm text-ink-muted">“{reads}”</span>}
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
              <span className="flex items-center gap-1.5 text-caption text-sky">
                <Icon name="book" size={14} />
                {chapter}
              </span>
            )}
          </span>,
          document.body,
        )}
    </span>
  )
}
