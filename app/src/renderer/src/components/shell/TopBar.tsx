import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { NextUpRing } from '@/components/game/NextUp'
import { cn } from '@/lib/cn'
import { Icon } from '../ui/Icon'
import { Mark, Wordmark } from './Brand'
import { DeviceChip } from './DeviceChip'

interface TopBarProps {
  /** The brand mark as a button (Octave opens the studio) or a link home (Compass). */
  onBrand?: () => void
  /** Headings in the middle (Compass). */
  children?: ReactNode
  /** Extra space at the left for the macOS window buttons. */
  topInset?: boolean
  onSearch: () => void
  device: { connected: boolean; name?: string; keys?: number; octave?: number }
  /** Extra controls before the search box (Octave's "All rooms"). */
  extra?: ReactNode
}

/**
 * The strip across the top in Octave and Compass: the brand, the headings if there are any, then the things the sidebar
 * kept in its footer (the keyboard) and the ways to jump anywhere (search) and to Settings. The strip drags the window;
 * the controls in it do not. On Windows and Linux the right edge is left clear for the window buttons.
 */
export function TopBar({ onBrand, children, topInset, onSearch, device, extra }: TopBarProps) {
  const brand = (
    <>
      <Mark />
      <Wordmark />
    </>
  )
  const brandClass = 'app-no-drag flex items-center gap-2.5 rounded-sm no-underline'
  return (
    <header
      className={cn(
        'app-drag flex h-14 shrink-0 items-center gap-4 border-b border-line-soft',
        topInset ? 'pr-6 pl-24' : 'pr-40 pl-6',
      )}
    >
      {onBrand ? (
        <button
          type="button"
          onClick={onBrand}
          aria-label="Open the studio, a map of every screen"
          className={brandClass}
        >
          {brand}
        </button>
      ) : (
        <Link to="/" aria-label="Keyline, today" className={brandClass}>
          {brand}
        </Link>
      )}
      <div className="flex min-w-0 flex-1 justify-center">{children}</div>
      <div className="app-no-drag flex items-center gap-2.5">
        <NextUpRing />
        {extra}
        <button
          type="button"
          onClick={onSearch}
          aria-label="Jump to a screen"
          className="flex h-8 items-center gap-2.5 rounded-sm border border-line-control bg-stage-0 px-2.5 text-body-sm text-ink-muted hover:text-ink"
        >
          <Icon name="search" size={16} />
          <span className="max-xl:hidden">Jump to a screen</span>
          <kbd className="rounded-xs border border-line px-1.5 font-sans text-caption text-ink-faint max-xl:hidden">
            {topInset ? '⌘K' : 'Ctrl K'}
          </kbd>
        </button>
        <DeviceChip
          connected={device.connected}
          name={device.name}
          keys={device.keys}
          octave={device.octave}
          className="max-xl:hidden"
        />
        <span
          role="status"
          aria-label={device.connected ? (device.name ?? 'MIDI keyboard') : 'No keyboard connected'}
          className="grid size-8 place-items-center xl:hidden"
        >
          <span
            aria-hidden
            className={cn('size-2 rounded-full', device.connected ? 'bg-success' : 'bg-danger')}
          />
        </span>
        <Link
          to="/settings"
          aria-label="Settings"
          className="grid size-8 place-items-center rounded-sm border border-line-control bg-stage-0 text-ink-muted hover:text-ink aria-[current=page]:border-selected-line aria-[current=page]:text-ink"
        >
          <Icon name="sliders" size={17} />
        </Link>
      </div>
    </header>
  )
}
