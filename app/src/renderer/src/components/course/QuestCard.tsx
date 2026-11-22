import { SWEEP_STAGES } from '@shared/quests'
import { Link } from '@tanstack/react-router'
import { stageText } from '@/content/side-quests'
import { chapterHead } from '@/content/theory'
import { keysToPlay, type QuestStatus } from '@/engine/quests'
import { ringOf } from '@/engine/theory/key'
import { cn } from '@/lib/cn'
import { TIER_COLOR, TIER_LABEL } from '../game/rewards'
import { Badge } from '../ui/Badge'
import { Button, buttonClass } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Meta } from '../ui/Meta'

/** One side quest on the course map: its three stages, its keys round the circle, and the next sitting. */
export function QuestCard({
  status,
  primary = false,
  onPlay,
  onFirstSteps,
}: {
  status: QuestStatus
  /** The quest to play next on the page: its play button is the page's one brass action (decisions.md 6). */
  primary?: boolean
  onPlay: () => void
  onFirstSteps: () => void
}) {
  const { quest, stage, next, keys, locked } = status
  const playable = keysToPlay(status)
  const closed = keys.filter((k) => !k.open).length
  const done = keys.filter((k) => k.tier).length
  const [one, many] =
    quest.goal.kind === 'set'
      ? (quest.goal.unit ?? ['item', 'items'])
      : quest.goal.kind === 'trial'
        ? ['tempo', 'tempos']
        : ['key', 'keys']

  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-md border border-line p-panel',
        locked ? 'bg-transparent' : 'bg-stage-100',
      )}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="m-0 flex items-center gap-2 text-heading-lg font-semibold">
          {locked && <Icon name="lock" size={15} className="text-ink-faint" />}
          {quest.title}
        </h3>
        <Meta items={[`${done}/${keys.length} ${many}`, `${quest.minutes}\u00a0min`]} />
      </header>

      {locked ? (
        <p className="m-0 text-body-sm text-ink-muted">{status.lockedBecause}</p>
      ) : (
        <>
          {quest.intro.map((p) => (
            <p key={p.slice(0, 24)} className="m-0 max-w-measure text-body-sm text-ink-muted">
              {p}
            </p>
          ))}

          {quest.theory && quest.theory.length > 0 && (
            <p className="m-0 flex flex-wrap items-center gap-2 text-body-sm text-ink-muted">
              Theory behind this:
              {quest.theory.map((id) => (
                <Link
                  key={id}
                  to="/theory/$chapterId"
                  params={{ chapterId: id }}
                  className={cn(buttonClass('secondary', 'sm'), 'no-underline')}
                >
                  <Icon name="book" size={14} /> {chapterHead(id)?.title}
                </Link>
              ))}
            </p>
          )}

          <ol className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Stages">
            {SWEEP_STAGES.map((s) => {
              const reached = stage !== null && SWEEP_STAGES.indexOf(stage) >= SWEEP_STAGES.indexOf(s)
              return (
                <li
                  key={s}
                  aria-current={s === next ? 'step' : undefined}
                  className={cn(
                    'flex items-center gap-1.5 rounded-pill border px-3 py-1 text-caption font-semibold',
                    reached ? 'border-transparent bg-stage-200 text-ink' : 'border-line text-ink-muted',
                    // The stage being worked on is the current one: neutral, with aria-current (decisions.md 11).
                    s === next && 'border-selected-line bg-selected text-ink',
                  )}
                >
                  <span
                    aria-hidden
                    className="size-3 rounded-full"
                    style={{ background: reached ? TIER_COLOR[s] : 'var(--color-line-control)' }}
                  />
                  {TIER_LABEL[s]}
                  {reached && <Icon name="check" size={12} />}
                </li>
              )
            })}
          </ol>

          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Keys">
            {keys.map((k) => (
              <li
                key={k.key}
                title={`${k.label}: ${k.open ? TIER_LABEL[k.tier ?? 'none'] : `opens with ring ${ringOf(k.key)}`}`}
                className={cn(
                  'grid h-8 min-w-10 place-items-center rounded-sm px-1.5 text-caption font-medium tabular-nums',
                  k.open ? 'text-ink' : 'text-ink-faint opacity-60',
                  !k.tier && 'shadow-ring-control',
                )}
                style={
                  k.tier
                    ? { background: `color-mix(in oklab, ${TIER_COLOR[k.tier]} 55%, var(--color-stage-0))` }
                    : undefined
                }
              >
                {k.label}
              </li>
            ))}
          </ul>

          <footer className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 max-w-[52ch] text-body-sm text-ink-muted text-pretty">
              {next === null
                ? 'Every key is clean at tempo. This one is yours.'
                : playable.length === 0
                  ? `The rest of the keys open after the next Cue (${closed} still closed).`
                  : `${TIER_LABEL[next]}: ${stageText(quest.goal, next)} ${playable.length} ${playable.length === 1 ? one : many} to go.`}
            </p>
            {quest.firstSteps && (
              <Button variant={stage || done ? 'ghost' : 'secondary'} size="sm" onClick={onFirstSteps}>
                First steps
              </Button>
            )}
            {next && playable.length > 0 && (
              <Button variant={primary ? 'primary' : 'secondary'} size="sm" onClick={onPlay}>
                {quest.goal.kind === 'trial'
                  ? `Play at ${playable[0]?.label}`
                  : `Play ${Math.min(6, playable.length)} ${Math.min(6, playable.length) === 1 ? one : many}`}
              </Button>
            )}
            {stage && next === null && <Badge tone="success">Gold</Badge>}
          </footer>
        </>
      )}
    </article>
  )
}
