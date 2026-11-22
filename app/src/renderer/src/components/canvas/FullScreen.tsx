import { type ReactNode, useRef } from 'react'
import { Button } from '@/components/ui/Button'
import { useFocusTrap, useLayer } from '@/lib/layers'

interface Props {
  title: string
  onClose: () => void
  /** Controls above the canvas: search, filters. */
  toolbar?: ReactNode
  /** The side panel for whatever is chosen on the canvas. */
  sidebar?: ReactNode
  children: ReactNode
}

/** How to move around a canvas: one string for the canvas on a page and the full-window one (audit S43). */
export const CANVAS_HINT = 'Drag to move. Pinch, or hold Ctrl and scroll, to zoom.'

/** A line saying how to move around, for the corner of any canvas. */
export function CanvasHint() {
  return (
    <p className="pointer-events-none absolute bottom-3 left-4 m-0 rounded-sm bg-stage-0/80 px-2 py-1 text-body-sm text-ink-faint">
      {CANVAS_HINT} Click a dot to follow its links.
    </p>
  )
}

/** Zoom in, zoom out and reset, in the corner of a canvas. */
export function CanvasControls({
  onZoomIn,
  onZoomOut,
  onReset,
}: {
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}) {
  return (
    <div className="absolute right-3 bottom-3 flex flex-col gap-1">
      <Button size="sm" icon="plus" label="Zoom in" onClick={onZoomIn} />
      <Button size="sm" icon="minus" label="Zoom out" onClick={onZoomOut} />
      <Button size="sm" icon="restart" label="Reset the view" onClick={onReset} />
    </div>
  )
}

/**
 * A page of its own over the whole window for a big canvas: the canvas fills it and a side panel holds the details of
 * whatever is chosen, so the canvas can be as large and as loosely spaced as it needs to be. Esc closes it, and focus
 * goes back to the button that opened it.
 */
export function FullScreen({ title, onClose, toolbar, sidebar, children }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  useLayer(onClose)
  useFocusTrap(box, close)
  return (
    <div
      ref={box}
      className="fixed inset-0 z-dialog flex flex-col bg-stage-0"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line bg-stage-100 px-5 py-3">
        <h2 className="m-0 font-display text-display-sm font-medium">{title}</h2>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">{toolbar}</div>
        <Button ref={close} variant="secondary" icon="chevronLeft" onClick={onClose}>
          Close (Esc)
        </Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="relative min-w-0 flex-1">
          {children}
          <CanvasHint />
        </div>
        {sidebar && (
          // The details panel is wider than a page rail: it holds a chapter card or a skill's panel beside the canvas.
          <div className="w-115 shrink-0 overflow-y-auto border-l border-line bg-stage-100">{sidebar}</div>
        )}
      </div>
    </div>
  )
}
