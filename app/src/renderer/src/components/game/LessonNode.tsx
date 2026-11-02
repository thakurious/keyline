import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { Badge } from '../ui/Badge'
import { Icon, type IconName } from '../ui/Icon'
import { StarRating } from './rewards'

export type LessonState = 'mastered' | 'complete' | 'current' | 'available' | 'locked' | 'hardware'

const GLYPH: Record<LessonState, IconName> = {
  locked: 'lock',
  hardware: 'piano',
  available: 'play',
  current: 'play',
  complete: 'check',
  mastered: 'star',
}

const GLYPH_STYLE: Record<LessonState, string> = {
  mastered: 'bg-brass text-on-brass shadow-[0_0_14px_color-mix(in_oklab,var(--color-brass)_45%,transparent)]',
  complete:
    'bg-[color-mix(in_oklab,var(--color-brass)_18%,var(--color-stage-0))] text-brass shadow-[inset_0_0_0_1.5px_var(--color-brass)]',
  current: 'bg-sky text-on-brass shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-sky)_22%,transparent)]',
  available: 'bg-stage-0 text-ink-muted shadow-[inset_0_0_0_1.5px_var(--color-line-control)]',
  locked: 'bg-stage-0 text-ink-faint shadow-[inset_0_0_0_1.5px_var(--color-line-control)]',
  hardware: 'bg-stage-0 text-ink-faint shadow-[inset_0_0_0_1.5px_var(--color-line-control)]',
}

interface LessonNodeProps {
  title: string
  number?: string
  state?: LessonState
  kind?: 'lesson' | 'cue' | 'review' | 'reading'
  stars?: number
  minutes?: number
  detail?: string
  /** A lesson number for `locked`, a key count for `hardware`. */
  requires?: string | number
  onClick?: () => void
}

/** One lesson in the course map. Locked rows are disabled and always say why. */
export function LessonNode({
  title,
  number,
  state = 'available',
  kind = 'lesson',
  stars = 0,
  minutes,
  detail,
  requires,
  onClick,
}: LessonNodeProps) {
  const disabled = state === 'locked' || state === 'hardware'
  // A lesson that was locked a moment ago and is open now lights up, once.
  const before = useRef(state)
  const [opened, setOpened] = useState(false)
  useEffect(() => {
    const was = before.current
    before.current = state
    if ((was === 'locked' || was === 'hardware') && state !== 'locked' && state !== 'hardware') {
      setOpened(true)
      const t = window.setTimeout(() => setOpened(false), 2000)
      return () => window.clearTimeout(t)
    }
  }, [state])
  return (
    <button
      type="button"
      disabled={disabled && !onClick}
      onClick={onClick}
      className={cn(
        'flex w-full min-w-0 items-center gap-4 rounded-md border border-line px-4 py-3 text-left',
        opened && 'kl-glow border-brass/60',
        disabled ? 'bg-transparent hover:bg-stage-100/60' : 'bg-stage-100 hover:bg-stage-200',
        state === 'current' &&
          'border-[color-mix(in_oklab,var(--color-sky)_55%,var(--color-line))] bg-stage-200',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-full',
          GLYPH_STYLE[state],
          opened && 'kl-pop',
        )}
      >
        <Icon name={GLYPH[state]} size={16} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span
          className={cn(
            kind === 'cue'
              ? 'font-display text-[18px]/[22px] font-semibold italic'
              : 'text-[15px]/5 font-semibold',
            disabled ? 'text-ink-muted' : 'text-ink',
          )}
        >
          {title}
        </span>
        <span className="flex flex-wrap items-center gap-2 text-body-sm text-ink-muted">
          {number && <span className="font-mono text-[12px] text-ink-faint">{number}</span>}
          {kind === 'cue' && (
            <Badge tone="brass" icon="sparkle">
              Cue
            </Badge>
          )}
          {kind === 'review' && (
            <Badge tone="sky" icon="restart">
              Review
            </Badge>
          )}
          {kind === 'reading' && <Badge icon="book">Read first</Badge>}
          {minutes && <span>{minutes} min</span>}
          {detail && <span>{detail}</span>}
          {state === 'hardware' && requires && (
            <Badge tone="warning" icon="piano">
              Needs {requires}+ keys
            </Badge>
          )}
          {state === 'locked' && requires && <span>Unlocks after {requires}</span>}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-3">
        {(state === 'complete' || state === 'mastered') && <StarRating stars={stars} />}
        {state === 'current' && <Badge tone="sky">Up next</Badge>}
        {!disabled && <Icon name="chevronRight" size={16} className="text-ink-faint" />}
      </span>
    </button>
  )
}
