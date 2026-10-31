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
  eyebrow?: string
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
  scene,
  tags = [],
  passes,
  reward,
  action,
  onStart,
}: CueCardProps) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-[color-mix(in_oklab,var(--color-brass)_35%,var(--color-line))] bg-stage-100">
      <div className="relative flex flex-col gap-2 overflow-hidden bg-[radial-gradient(120%_140%_at_85%_0%,color-mix(in_oklab,var(--color-brass)_18%,var(--color-stage-0))_0%,var(--color-stage-0)_60%)] px-6 pt-8 pb-6">
        <div aria-hidden className="absolute inset-y-0 right-6 flex items-end gap-1.5 opacity-55">
          {STRIPS.map(([role, h], i) => (
            <span
              key={role}
              className="w-2.5 rounded-xs bg-(--role)"
              style={{ height: h, marginBottom: (i % 2) * 18, '--role': ROLE_COLOR[role] } as CSSProperties}
            />
          ))}
        </div>
        <div className="relative text-label font-semibold text-brass uppercase">{eyebrow}</div>
        <h3 className="relative m-0 font-display text-[32px]/9 font-medium text-balance text-ink italic">
          {title}
        </h3>
        {scene && (
          <p className="relative m-0 max-w-[46ch] font-display text-[16px]/[22px] text-ink-muted italic">
            {scene}
          </p>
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
              className="grid grid-cols-[28px_1fr_auto] items-center gap-3 border-b border-line-soft py-2 last:border-b-0"
            >
              <span
                className={cn(
                  'grid size-7 place-items-center rounded-full font-mono text-[12px] font-semibold',
                  p.status === 'done' && 'bg-brass text-on-brass',
                  p.status === 'current' && 'bg-sky text-on-brass',
                  !p.status &&
                    'bg-stage-0 text-ink-muted shadow-[inset_0_0_0_1.5px_var(--color-line-control)]',
                )}
              >
                {p.status === 'done' ? <Icon name="check" size={14} /> : i + 1}
              </span>
              <div>
                <div className="text-[14px]/[18px] font-semibold text-ink">{p.name}</div>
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
            <div className="flex items-center gap-2 font-mono text-body-sm text-ink-muted">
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
