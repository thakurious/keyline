import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { MissionState } from '@/engine/campaign'
import { cn } from '@/lib/cn'
import { StarRating } from '../game/rewards'
import { Badge } from '../ui/Badge'
import { Button, buttonClass } from '../ui/Button'
import { Icon, type IconName } from '../ui/Icon'
import { Meta } from '../ui/Meta'

const GLYPH: Record<MissionState, IconName> = {
  locked: 'lock',
  hardware: 'piano',
  available: 'play',
  current: 'play',
  complete: 'check',
  mastered: 'star',
}

// Done is completion, so success; the mission to play next is the neutral current state (decisions.md 11).
const GLYPH_STYLE: Record<MissionState, string> = {
  mastered: 'bg-success text-on-brass',
  complete: 'bg-stage-200 text-success shadow-ring-control',
  current: 'bg-stage-0 text-ink shadow-ring-control',
  available: 'bg-stage-0 text-ink-muted shadow-ring-control',
  locked: 'bg-stage-0 text-ink-faint shadow-ring-control',
  hardware: 'bg-stage-0 text-ink-faint shadow-ring-control',
}

interface MissionRowProps {
  id: string
  title: string
  state: MissionState
  kind?: 'lesson' | 'cue'
  stars?: number
  minutes?: number
  /** Why it waits, only when that is news: a row that just says "after the one above" leaves it out. */
  reason?: string
  /** The same reason in full, for screen readers, whether or not it is shown. */
  fullReason?: string
  /** A key count for a mission that needs a bigger keyboard. */
  requiresKeys?: number
  /** This is the mission to do next: the current row, with its action inside it. */
  next?: boolean
  /** The mission waits only on this Crash Course chapter. */
  chapter?: { number: number; title?: string }
  onKnowChapter?: () => void
}

/**
 * One mission in an Act: a divided row, not a card. The row leads to the mission's brief. The mission to do next is the
 * current row ("Up next") with its action inside it; when it waits only on a chapter, the action is to read it
 * (audit H3). A locked row says why only where the reason is not simply "the one above" (audit H9).
 */
export function MissionRow({
  id,
  title,
  state,
  kind = 'lesson',
  stars = 0,
  minutes,
  reason,
  fullReason,
  requiresKeys,
  next = false,
  chapter,
  onKnowChapter,
}: MissionRowProps) {
  const disabled = state === 'locked' || state === 'hardware'
  const showCurrent = next
  // A mission that was locked a moment ago and is open now lights up once.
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

  const glyph = showCurrent && disabled ? 'book' : GLYPH[state]
  const readChapter = chapter && (
    <>
      <Link
        to="/theory/$chapterId"
        params={{ chapterId: `cc.${chapter.number}` }}
        className={buttonClass(showCurrent ? 'primary' : 'secondary', 'sm')}
      >
        Read chapter {chapter.number}
      </Link>
      <Button size="sm" variant="ghost" onClick={onKnowChapter}>
        I already know it
      </Button>
    </>
  )

  return (
    <li
      className={cn(
        'flex min-w-0 flex-col gap-2 py-3',
        showCurrent && '-mx-card rounded-sm bg-selected px-card',
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Link
          to="/mission/$missionId"
          params={{ missionId: id }}
          aria-current={showCurrent ? 'step' : undefined}
          className="flex min-w-0 flex-1 items-center gap-4 rounded-sm text-left no-underline"
        >
          <span
            aria-hidden
            className={cn(
              'grid size-9 shrink-0 place-items-center rounded-full',
              showCurrent && disabled ? GLYPH_STYLE.current : GLYPH_STYLE[state],
              opened && 'kl-pop',
            )}
          >
            <Icon name={glyph} size={16} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span
              className={cn(
                'text-body-lg font-semibold',
                disabled && !showCurrent ? 'text-ink-muted' : 'text-ink',
              )}
            >
              {title}
            </span>
            <span className="flex flex-wrap items-center gap-2">
              {showCurrent && <Badge tone="sky">Up next</Badge>}
              {kind === 'cue' && <Badge icon="sparkle">Cue</Badge>}
              {state === 'hardware' && requiresKeys && <Badge icon="piano">Needs {requiresKeys}+ keys</Badge>}
              <Meta items={[id, minutes ? `${minutes} min` : undefined]} />
            </span>
            {reason && <span className="text-body-sm text-ink-muted">{reason}</span>}
            {!reason && fullReason && <span className="sr-only">{fullReason}</span>}
          </span>
          {(state === 'complete' || state === 'mastered') && <StarRating stars={stars} />}
          {!disabled && !showCurrent && <Icon name="chevronRight" size={16} className="text-ink-faint" />}
        </Link>
        {showCurrent && !chapter && (
          <Link to="/mission/$missionId" params={{ missionId: id }} className={buttonClass('primary', 'sm')}>
            Open mission
          </Link>
        )}
      </div>
      {chapter && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pl-13 text-body-sm text-ink-muted">
          <span className="min-w-0 basis-64 flex-1 text-pretty">
            Builds on Crash Course chapter {chapter.number}
            {chapter.title ? `, ${chapter.title}` : ''}.
          </span>
          <span className="flex items-center gap-2">{readChapter}</span>
        </div>
      )}
    </li>
  )
}
