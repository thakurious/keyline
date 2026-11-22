import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { type NoteRole, ROLE_COLOR } from '@/lib/music'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { StarRating } from './rewards'

export interface CuePass {
  name: string
  instrument?: string
  status?: 'done' | 'current'
  stars?: number
}

interface CueCardProps {
  title: string
  /** A short line above the title: what kind of Cue this is ("Act 1 Cue"). Sentence case, never a label in capitals. */
  eyebrow?: string
  /** The heading level of the title: h2 by default, h3 inside a titled section (audit S22). */
  level?: 2 | 3
  /**
   * Shows the title in the card. Off when the page's h1 already says the same thing (the mission brief), so the Cue's
   * name is not set in Bodoni twice (audit S31); the title still names the card for screen readers.
   */
  showTitle?: boolean
  scene?: string
  tags?: string[]
  passes: CuePass[]
  reward?: string
  action?: string
  onStart?: () => void
}

const STRIPS: [NoteRole, number][] = [
  ['root', 70],
  ['third', 110],
  ['fifth', 54],
  ['melody', 140],
  ['seventh', 88],
]

/** A Cue: the boss challenge at the end of a unit, scored like a film moment and played in passes. */
export function CueCard({
  title,
  eyebrow = 'Cue',
  level = 2,
  showTitle = true,
  scene,
  tags = [],
  passes,
  reward,
  action,
  onStart,
}: CueCardProps) {
  const Title = `h${level}` as const
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-line-lit bg-stage-100">
      <div className="surface-lit relative flex flex-col gap-2 overflow-hidden px-6 pt-8 pb-6">
        <div aria-hidden className="absolute inset-y-0 right-6 flex items-end gap-1.5 opacity-55">
          {STRIPS.map(([role, h], i) => (
            <span
              key={role}
              className="w-2.5 rounded-xs bg-(--role)"
              style={{ height: h, marginBottom: (i % 2) * 18, '--role': ROLE_COLOR[role] } as CSSProperties}
            />
          ))}
        </div>
        <div className="relative text-body-sm font-medium text-ink-muted">{eyebrow}</div>
        <Title
          className={cn(
            'relative m-0 font-display text-display-md font-medium text-balance text-ink italic',
            !showTitle && 'sr-only',
          )}
        >
          {title}
        </Title>
        {scene && (
          <p className="relative m-0 max-w-[46ch] font-display text-heading text-ink-muted italic">{scene}</p>
        )}
        {tags.length > 0 && (
          <div className="relative mt-2 flex flex-wrap gap-2">
            {tags.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-4 p-6">
        <ol className="m-0 list-none p-0">
          {passes.map((p, i) => (
            <li
              key={p.name}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-line-soft py-2 last:border-b-0"
            >
              <span
                className={cn(
                  'grid size-7 place-items-center rounded-full text-caption font-semibold tabular-nums',
                  // Done is completion (success), the pass to play now is guidance (sky); brass stays for the action.
                  p.status === 'done' && 'bg-success text-on-brass',
                  p.status === 'current' && 'bg-sky text-on-brass',
                  !p.status && 'bg-stage-0 text-ink-muted shadow-ring-control',
                )}
              >
                {p.status === 'done' ? <Icon name="check" size={14} /> : i + 1}
              </span>
              <div>
                <div className="text-body leading-4.5 font-semibold text-ink">{p.name}</div>
                {p.instrument && <div className="text-body-sm text-ink-muted">{p.instrument}</div>}
              </div>
              {p.status === 'done' && p.stars !== undefined ? (
                <StarRating stars={p.stars} size={14} />
              ) : p.status === 'current' ? (
                <Badge tone="sky">Now</Badge>
              ) : null}
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {reward ? (
            <div className="flex items-center gap-2 text-body-sm text-ink-muted tabular-nums">
              <Icon name="trophy" size={16} />
              <strong className="font-semibold text-brass">{reward}</strong>
            </div>
          ) : (
            <span />
          )}
          {onStart && (
            <Button variant="primary" icon="play" onClick={onStart}>
              {action ?? 'Score this cue'}
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
