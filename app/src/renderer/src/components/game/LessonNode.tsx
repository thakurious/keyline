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

// Done is completion, so success, never brass (audit S28); the mission to play next is guidance, so sky.
const GLYPH_STYLE: Record<LessonState, string> = {
  mastered: 'bg-success text-on-brass',
  complete: 'bg-stage-200 text-success shadow-ring-control',
  current: 'bg-sky text-on-brass ring-4 ring-sky/20',
  available: 'bg-stage-0 text-ink-muted shadow-ring-control',
  locked: 'bg-stage-0 text-ink-faint shadow-ring-control',
  hardware: 'bg-stage-0 text-ink-faint shadow-ring-control',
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
      aria-current={state === 'current' ? 'step' : undefined}
      className={cn(
        'flex w-full min-w-0 items-center gap-4 rounded-md border border-line px-4 py-3 text-left transition-colors duration-control',
        opened && 'kl-glow border-brass/60',
        disabled ? 'bg-transparent hover:bg-stage-100/60' : 'bg-stage-100 hover:bg-stage-200',
        // The mission to play now is the current one: the neutral current state (decisions.md 11).
        state === 'current' && 'border-selected-line bg-selected',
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
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={cn('text-body-lg font-semibold', disabled ? 'text-ink-muted' : 'text-ink')}>
          {title}
        </span>
        <span className="flex flex-wrap items-center gap-2 text-body-sm text-ink-muted">
          {number && <span className="text-caption text-ink-faint tabular-nums">{number}</span>}
          {kind === 'cue' && <Badge icon="sparkle">Cue</Badge>}
          {kind === 'review' && (
            <Badge tone="sky" icon="restart">
              Review
            </Badge>
          )}
          {kind === 'reading' && <Badge icon="book">Read first</Badge>}
          {minutes && <span>{minutes} min</span>}
          {detail && <span>{detail}</span>}
          {state === 'hardware' && requires && (
            // Information for a smaller keyboard, not a warning (audit S29).
            <Badge icon="piano">Needs {requires}+ keys</Badge>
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
