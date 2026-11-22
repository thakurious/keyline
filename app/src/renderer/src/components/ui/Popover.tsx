import { type ReactNode, useEffect, useRef } from 'react'
import { cn } from '@/lib/cn'
import { useLayer, useReturnFocus } from '@/lib/layers'

interface PopoverProps {
  open: boolean
  onClose: () => void
  /** The accessible name: what this pop-up is ("Next up", "C major"). */
  label: string
  /** Which edge of the trigger it lines up with. */
  align?: 'start' | 'end'
  /** Moves focus into the pop-up when it opens (to its first control). On by default. */
  focusOnOpen?: boolean
  className?: string
  children: ReactNode
}

/**
 * A small panel that opens beside the control that opened it and leaves the page usable: the trigger and the popover
 * sit inside one `relative` wrapper. Escape or a click elsewhere closes it; closing from inside it gives focus back to
 * the trigger. Non-modal, so it does not trap focus (use Dialog for that).
 */
export function Popover({
  open,
  onClose,
  label,
  align = 'end',
  focusOnOpen = true,
  className,
  children,
}: PopoverProps) {
  const box = useRef<HTMLDivElement>(null)
  useLayer(onClose, open)
  useReturnFocus(open, box)

  useEffect(() => {
    if (!open) return
    if (focusOnOpen) {
      const first = box.current?.querySelector<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      ;(first ?? box.current)?.focus({ preventScroll: true })
    }
    // A press anywhere outside the pop-up and its trigger (the wrapper around both) closes it.
    const wrapper = box.current?.parentElement
    const away = (e: MouseEvent) => {
      if (!wrapper?.contains(e.target as Node)) onClose()
    }
    window.addEventListener('mousedown', away)
    return () => window.removeEventListener('mousedown', away)
  }, [open, focusOnOpen, onClose])

  if (!open) return null
  return (
    <div
      ref={box}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      className={cn(
        'kl-rise absolute top-full z-popover mt-2 flex w-popover max-w-[calc(100vw-2rem)] flex-col gap-4 rounded-md border border-line bg-stage-100 p-card shadow-raised outline-none',
        align === 'end' ? 'right-0' : 'left-0',
        className,
      )}
    >
      {children}
    </div>
  )
}
