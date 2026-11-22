import { useNavigate } from '@tanstack/react-router'
import { useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { useFocusTrap, useLayer } from '@/lib/layers'
import { Icon } from '../ui/Icon'
import { BLURB, type NavItem } from './nav'

/**
 * The jump-to box (Ctrl K, or ⌘K on a Mac): type part of a screen's name or what it is for, move with the arrow keys,
 * press Enter. It is the quick way to anywhere in every kind of navigation, and it lists every screen.
 */
export function CommandPalette({ items, onClose }: { items: NavItem[]; onClose: () => void }) {
  const navigate = useNavigate()
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  useLayer(onClose)
  useFocusTrap(box, input)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    const starts = items.filter((i) => i.label.toLowerCase().startsWith(q))
    const rest = items.filter(
      (i) => !starts.includes(i) && `${i.label} ${BLURB[i.to] ?? ''}`.toLowerCase().includes(q),
    )
    return [...starts, ...rest]
  }, [items, query])

  const go = (item: NavItem | undefined) => {
    if (!item) return
    onClose()
    void navigate({ to: item.to })
  }
  const pick = Math.min(active, results.length - 1)

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a click outside closes it; Escape does the same from the keyboard
    <div
      className="fixed inset-0 z-dialog grid place-items-start justify-center bg-stage-0/85 p-6 pt-24"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label="Jump to a screen"
        tabIndex={-1}
        className="flex max-h-[70vh] w-full max-w-dialog flex-col overflow-hidden rounded-lg border border-line bg-stage-100 shadow-raised outline-none"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Icon name="search" size={18} className="text-ink-muted" />
          <input
            ref={input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive(Math.min(pick + 1, results.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive(Math.max(pick - 1, 0))
              } else if (e.key === 'Enter') {
                e.preventDefault()
                go(results[pick])
              }
            }}
            aria-label="Screen name"
            placeholder="Where to?"
            className="h-12 min-w-0 flex-1 bg-transparent text-body-lg text-ink placeholder:text-ink-faint"
          />
        </div>
        <ul aria-label="Screens" className="m-0 flex list-none flex-col gap-0.5 overflow-y-auto p-2">
          {results.map((item, i) => (
            <li key={item.to}>
              <button
                type="button"
                aria-current={i === pick ? 'true' : undefined}
                onClick={() => go(item)}
                onMouseMove={() => setActive(i)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left',
                  i === pick ? 'bg-selected text-ink' : 'text-ink-muted',
                )}
              >
                <Icon name={item.icon} size={18} />
                <span className="font-medium text-ink">{item.label}</span>
                <span className="min-w-0 flex-1 truncate text-body-sm">{BLURB[item.to]}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="px-3 py-6 text-center text-body text-ink-muted">
              Nothing by that name. Try “theory”, “film” or “settings”.
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}
