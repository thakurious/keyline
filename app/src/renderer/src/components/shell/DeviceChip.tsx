import { Meta } from '@/components/ui/Meta'
import { cn } from '@/lib/cn'

interface DeviceChipProps {
  name?: string
  keys?: number
  /** Octave shift relative to calibration; hidden when 0. */
  octave?: number
  connected?: boolean
  className?: string
}

/** The connected MIDI keyboard, its size and octave shift. Always visible. */
export function DeviceChip({ name, keys, octave = 0, connected = true, className }: DeviceChipProps) {
  const meta = [keys && `${keys} keys`, octave !== 0 && `Octave ${octave > 0 ? '+' : ''}${octave}`].filter(
    Boolean,
  )
  return (
    <span
      role="status"
      className={cn(
        'inline-flex h-7.5 max-w-full min-w-0 items-center gap-2.5 whitespace-nowrap rounded-pill border border-line bg-stage-100 pr-3 pl-2.5 text-caption font-semibold',
        connected ? 'text-ink' : 'text-ink-muted',
        className,
      )}
    >
      <span aria-hidden className={cn('size-2 rounded-full', connected ? 'bg-success' : 'bg-danger')} />
      <span className="truncate">{connected ? (name ?? 'MIDI keyboard') : 'No keyboard connected'}</span>
      {connected && meta.length > 0 && (
        <Meta items={meta} className="border-l border-line pl-2.5 text-caption font-medium" />
      )}
    </span>
  )
}
