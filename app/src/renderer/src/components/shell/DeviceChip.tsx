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
  const meta = [keys && `${keys} keys`, octave !== 0 && `Oct ${octave > 0 ? '+' : ''}${octave}`].filter(
    Boolean,
  )
  return (
    <span
      role="status"
      className={cn(
        'inline-flex h-[30px] items-center gap-2.5 whitespace-nowrap rounded-full border border-line bg-stage-100 pr-3 pl-2.5 text-[12px] font-semibold',
        connected ? 'text-ink' : 'text-ink-muted',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-2 rounded-full',
          connected ? 'bg-success shadow-[0_0_8px_var(--color-success)]' : 'bg-danger',
        )}
      />
      {connected ? (name ?? 'MIDI keyboard') : 'No keyboard connected'}
      {connected && meta.length > 0 && (
        <span className="border-l border-line pl-2.5 font-mono text-[11px] font-medium text-ink-muted">
          {meta.join(' · ')}
        </span>
      )}
    </span>
  )
}
