import { cn } from '@/lib/cn'

/** The Keyline mark: two ivory keys and one ebony key standing on a brass line. */
export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden className="shrink-0">
      <rect className="fill-key-ivory" x={3} y={3} width={9.5} height={17} rx={1.5} />
      <rect className="fill-key-ivory" x={13.5} y={3} width={9.5} height={17} rx={1.5} />
      <rect className="fill-key-ebony" x={9.5} y={3} width={7} height={10.5} rx={1} />
      <rect className="fill-brass" x={3} y={21.5} width={20} height={2} rx={1} />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'font-display text-display-sm leading-none font-medium tracking-[-0.01em] text-ink italic',
        className,
      )}
    >
      Keyline
    </span>
  )
}
