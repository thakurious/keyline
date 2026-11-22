import { type ReactNode, type RefObject, useId, useRef } from 'react'
import { cn } from '@/lib/cn'
import { useFocusTrap, useLayer } from '@/lib/layers'
import { Button } from './Button'

interface Props {
  title: string
  /**
   * @deprecated Eyebrows are retired (decisions.md 1). Shown, if given, as a quiet sentence-case line above the title;
   * delete it when it repeats the title.
   */
  eyebrow?: string
  onClose: () => void
  children: ReactNode
  /** Buttons along the bottom; they stay in view while the body scrolls. */
  footer?: ReactNode
  /** `wide` for a dialog that holds a set of choices (860px); the default is the 560px dialog. */
  size?: 'default' | 'wide'
  /** The element to focus when the dialog opens; the dialog box itself by default. */
  initialFocus?: RefObject<HTMLElement | null>
  /** Hides the Close button in the header, for a dialog whose footer already offers the way out. */
  hideClose?: boolean
}

/**
 * A window over the page for a set of choices. Focus moves into it and stays there; Escape or a click outside closes it,
 * and focus goes back to whatever opened it. The body scrolls inside it.
 */
export function Dialog({
  title,
  eyebrow,
  onClose,
  children,
  footer,
  size = 'default',
  initialFocus,
  hideClose,
}: Props) {
  const titleId = useId()
  const box = useRef<HTMLDivElement>(null)
  useLayer(onClose)
  useFocusTrap(box, initialFocus)
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a click outside closes it; Escape does the same from the keyboard
    <div
      className="fixed inset-0 z-dialog grid place-items-center bg-stage-0/85 p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'flex max-h-[92vh] w-full flex-col rounded-lg border border-line bg-stage-100 shadow-raised outline-none',
          size === 'wide' ? 'max-w-dialog-wide' : 'max-w-dialog',
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div className="flex min-w-0 flex-col gap-1">
            {eyebrow && <p className="m-0 text-body-sm text-ink-muted">{eyebrow}</p>}
            <h2 id={titleId} className="m-0 font-display text-display-section font-medium text-balance">
              {title}
            </h2>
          </div>
          {!hideClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <footer className="flex flex-wrap items-center gap-3 border-t border-line px-6 py-4">
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}

interface ConfirmProps {
  title: string
  /** One or two sentences: what will happen, and what is kept. */
  children: ReactNode
  /** The safe choice: it is the brass action and takes focus, so Enter does the safe thing. */
  keepLabel: string
  /** The action being confirmed, e.g. "Leave" or "Remove it". */
  confirmLabel: string
  onKeep: () => void
  onConfirm: () => void
  /** `danger` for something that cannot be undone (a removal, a reset). */
  tone?: 'default' | 'danger'
}

/**
 * A short question before something that loses work or cannot be undone. The safe choice is the primary action and has
 * focus; Escape or a click outside also keeps things as they are.
 */
export function ConfirmDialog({
  title,
  children,
  keepLabel,
  confirmLabel,
  onKeep,
  onConfirm,
  tone = 'default',
}: ConfirmProps) {
  const titleId = useId()
  const bodyId = useId()
  const box = useRef<HTMLDivElement>(null)
  const keep = useRef<HTMLButtonElement>(null)
  useLayer(onKeep)
  useFocusTrap(box, keep)
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a click outside keeps things as they are; Escape does the same
    <div
      className="fixed inset-0 z-dialog grid place-items-center bg-stage-0/85 p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onKeep()}
    >
      <div
        ref={box}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        className="flex w-full max-w-dialog flex-col gap-4 rounded-lg border border-line bg-stage-100 p-panel shadow-raised outline-none"
      >
        <h2 id={titleId} className="m-0 text-title font-semibold text-balance">
          {title}
        </h2>
        <div id={bodyId} className="text-body-lg text-ink-muted text-pretty">
          {children}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button ref={keep} variant="primary" onClick={onKeep}>
            {keepLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'ghost'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}

/**
 * A full-window step that has to be dealt with before the screen under it can be used (connect a keyboard, check the
 * timing): the content sits in the middle of a dimmed window, focus moves in and stays, and Escape does `onEscape`.
 */
export function Overlay({
  label,
  onEscape,
  className,
  children,
}: {
  /** The accessible name, usually the overlay's heading. */
  label: string
  onEscape: () => void
  className?: string
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  useLayer(onEscape)
  useFocusTrap(box)
  return (
    <div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className="fixed inset-0 z-overlay grid place-items-center overflow-y-auto bg-stage-0/95 p-8 outline-none"
    >
      <div className={cn('flex max-w-dialog flex-col gap-4', className)}>{children}</div>
    </div>
  )
}
