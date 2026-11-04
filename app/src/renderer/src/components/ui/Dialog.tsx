import { type ReactNode, useEffect, useId, useRef } from 'react'
import { Button } from './Button'

interface Props {
  title: string
  eyebrow?: string
  onClose: () => void
  children: ReactNode
  /** Buttons along the bottom; they stay in view while the body scrolls. */
  footer?: ReactNode
}

/** A window over the page for a set of choices: Escape or a click outside closes it, and the body scrolls inside it. */
export function Dialog({ title, eyebrow, onClose, children, footer }: Props) {
  const titleId = useId()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    box.current?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a click outside closes it; Escape does the same from the keyboard
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-stage-0/85 p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-[92vh] w-[min(860px,100%)] flex-col rounded-md border border-line bg-stage-100 shadow-2xl outline-none"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div className="flex flex-col gap-1">
            {eyebrow && <span className="text-label font-semibold text-ink-muted uppercase">{eyebrow}</span>}
            <h2 id={titleId} className="m-0 font-display text-[26px]/[32px] font-medium">
              {title}
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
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
