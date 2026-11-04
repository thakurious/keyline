import { type ReactNode, useEffect } from 'react'
import { Button } from '@/components/ui/Button'

interface Props {
  title: string
  onClose: () => void
  /** Controls above the canvas: search, filters. */
  toolbar?: ReactNode
  /** The side panel for whatever is chosen on the canvas. */
  sidebar?: ReactNode
  children: ReactNode
}

/** A line saying how to move around, for the corner of any canvas. */
export function CanvasHint() {
  return (
    <p className="pointer-events-none absolute bottom-3 left-4 m-0 rounded-sm bg-stage-0/80 px-2 py-1 text-body-sm text-ink-faint">
      Pinch or Ctrl and scroll to zoom · scroll or drag to move · click a dot to follow its links
    </p>
  )
}

/**
 * A page of its own over the whole window for a big canvas: the canvas fills it and a side panel holds the details of
 * whatever is chosen, so the canvas can be as large and as loosely spaced as it needs to be. Esc closes it.
 */
export function FullScreen({ title, onClose, toolbar, sidebar, children }: Props) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-stage-0"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line bg-stage-100 px-5 py-3">
        <h2 className="m-0 font-display text-[22px] font-medium">{title}</h2>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">{toolbar}</div>
        <Button variant="secondary" icon="chevronLeft" onClick={onClose} autoFocus>
          Close (Esc)
        </Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="relative min-w-0 flex-1">
          {children}
          <CanvasHint />
        </div>
        {sidebar && (
          <div className="w-[460px] shrink-0 overflow-y-auto border-l border-line bg-stage-100">
            {sidebar}
          </div>
        )}
      </div>
    </div>
  )
}
