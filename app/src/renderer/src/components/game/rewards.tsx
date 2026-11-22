import { cn } from '@/lib/cn'
import { Badge } from '../ui/Badge'
import { Icon, type IconName } from '../ui/Icon'
import { ProgressBar } from '../ui/Progress'
import { Tick } from '../ui/Tick'

export const STAR_PATH = 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z'

// ---------------------------------------------------------------- StarRating

export function StarRating({ stars, max = 3, size = 16 }: { stars: number; max?: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${stars} of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stars are a fixed row; position is their identity
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
          <path
            d={STAR_PATH}
            className={cn(
              '[stroke-linejoin:round] [stroke-width:1.5]',
              i < stars ? 'fill-brass stroke-brass' : 'fill-none stroke-line-control',
            )}
          />
        </svg>
      ))}
    </span>
  )
}

// ---------------------------------------------------------------- MasteryBadge

export type Tier = 'none' | 'bronze' | 'silver' | 'gold' | 'platinum'

export const TIER_LABEL: Record<Tier, string> = {
  none: 'Not started',
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  platinum: 'Platinum',
}

export const TIER_COLOR: Record<Exclude<Tier, 'none'>, string> = {
  bronze: 'var(--color-tier-bronze)',
  silver: 'var(--color-tier-silver)',
  gold: 'var(--color-tier-gold)',
  platinum: 'var(--color-tier-platinum)',
}

/**
 * The one way a mastery tier is drawn (audit S30): a disc in the tier colour from the tier-* tokens, the same in the
 * badge, the heatmap legend, the Skill Tree and its panel. Pair it with the tier's name wherever it appears, since the
 * colours alone are close for some players.
 */
export function TierSwatch({
  tier,
  size = 'md',
  className,
}: {
  tier: Tier
  size?: 'sm' | 'md'
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block shrink-0 rounded-full',
        size === 'sm' ? 'size-3' : 'size-4.5',
        tier === 'none'
          ? 'shadow-ring-control'
          : 'bg-(--tier) shadow-[inset_0_0_0_3px_color-mix(in_oklab,var(--tier)_55%,var(--color-stage-0))]',
        className,
      )}
      style={tier === 'none' ? undefined : ({ '--tier': TIER_COLOR[tier] } as React.CSSProperties)}
    />
  )
}

/** A tier as a small badge: the swatch and its name. */
export function MasteryBadge({ tier, label }: { tier: Tier; label?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6.5 items-center gap-2 rounded-pill bg-stage-200 pr-2.5 pl-1 text-caption font-semibold',
        tier === 'none' ? 'text-ink-muted' : 'text-ink',
      )}
    >
      <TierSwatch tier={tier} />
      {label ?? TIER_LABEL[tier]}
    </span>
  )
}

// ---------------------------------------------------------------- LevelBar

interface LevelBarProps {
  level: number
  rank: string
  nextRank?: string
  xp: number
  next: number
}

/** One number format for counters, in the player's own locale. */
export const formatCount = (n: number) => new Intl.NumberFormat().format(Math.round(n))

/**
 * Level, rank and XP towards the next level. The numeral and rank are in Hanken (the page keeps its Bodoni for the
 * title and one musical moment, decisions.md 8); the XP figures never break across lines.
 */
export function LevelBar({ level, rank, nextRank, xp, next }: LevelBarProps) {
  return (
    <div className="flex min-w-0 items-center gap-4">
      <div className="min-w-14 text-center text-display-lg leading-none font-semibold text-brass tabular-nums">
        <span className="sr-only">Level </span>
        <span key={level} className="kl-pop inline-block">
          {level}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="text-heading-lg font-semibold text-ink">{rank}</div>
        <ProgressBar value={xp} max={next} />
        <div className="flex flex-col gap-0.5 text-caption font-medium text-ink-muted tabular-nums">
          <span className="whitespace-nowrap">
            <Tick value={xp} format={formatCount} />
            {` / ${formatCount(next)}\u00a0XP`}
          </span>
          {nextRank && <span className="truncate">Next: {nextRank}</span>}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Streak

export type StreakDay = 'done' | 'frozen' | 'today' | null
const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const DAY_TITLE: Record<Exclude<StreakDay, null>, string> = {
  done: 'Goal met',
  frozen: 'Freeze used',
  today: 'Today',
}

export function Streak({
  days,
  best,
  week = [],
  atRisk = false,
}: {
  days: number
  best?: number
  week?: StreakDay[]
  /** Today's goal is not met yet and the day is getting on: the flame burns low. */
  atRisk?: boolean
}) {
  return (
    <div className="flex items-center gap-4">
      <span
        className={cn('inline-grid', atRisk && 'opacity-55')}
        title={atRisk ? 'Practise today to keep the streak' : undefined}
      >
        <Icon name="flame" size={34} className="text-brass" />
      </span>
      <div>
        <div className="flex items-baseline gap-2">
          <span
            key={days}
            className="kl-pop text-display-md leading-none font-semibold text-ink tabular-nums"
          >
            {days}
          </span>
          <span className="text-body-sm text-ink-muted">
            {days === 0 ? 'No streak yet' : days === 1 ? 'day in a row' : 'days in a row'}
          </span>
        </div>
        {best ? <div className="mt-0.5 text-body-sm text-ink-muted tabular-nums">Best: {best}</div> : null}
        {week.length > 0 && (
          <div className="mt-1.5 flex gap-1.5">
            {week.map((d, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: the week is a fixed seven-slot row
                key={i}
                className="flex flex-col items-center gap-1 text-label font-medium text-ink-muted"
              >
                <span
                  title={d ? DAY_TITLE[d] : 'Not practised'}
                  className={cn(
                    'size-4 rounded-xs',
                    d === 'done' && 'bg-brass',
                    d === 'frozen' && 'bg-sky/60',
                    d === 'today' && 'border-2 border-selected-line bg-selected',
                    d === null && 'bg-stage-300',
                  )}
                />
                {DAY_LETTERS[i]}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- AchievementCard

interface AchievementCardProps {
  title: string
  description: string
  tier?: Exclude<Tier, 'none'>
  icon?: IconName
  unlocked?: boolean
  progress?: [number, number]
  date?: string
  /** A secret achievement: the padlock stands in for its icon until it is earned. */
  secret?: boolean
}

export function AchievementCard({
  title,
  description,
  tier = 'gold',
  icon = 'trophy',
  unlocked,
  progress,
  date,
  secret,
}: AchievementCardProps) {
  // Every unearned achievement shows its own icon, dimmed; the padlock means only "secret" (audit S48).
  const hidden = !unlocked && secret
  return (
    <div
      className="flex min-w-0 items-center gap-4 rounded-md border border-line bg-stage-100 p-card"
      style={{ '--tier': TIER_COLOR[tier] } as React.CSSProperties}
    >
      <div
        className={cn(
          'grid size-13 shrink-0 place-items-center rounded-full',
          unlocked
            ? 'bg-[radial-gradient(circle_at_50%_35%,color-mix(in_oklab,var(--tier)_22%,var(--color-stage-200)),var(--color-stage-0))] text-(--tier) shadow-[inset_0_0_0_2px_var(--tier),0_0_0_4px_var(--color-stage-100),0_0_0_5px_color-mix(in_oklab,var(--tier)_40%,transparent)]'
            : 'bg-stage-0 text-ink-faint shadow-ring-control',
        )}
      >
        <Icon name={hidden ? 'lock' : icon} size={22} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className={cn('text-body leading-5 font-semibold', unlocked ? 'text-ink' : 'text-ink-muted')}>
          {title}
        </div>
        <div className="text-body-sm text-ink-muted">{description}</div>
        {!unlocked && progress && (
          <ProgressBar
            className="mt-1.5"
            value={progress[0]}
            max={progress[1]}
            tone="sky"
            showValue
            valueText={`${formatCount(progress[0])} / ${formatCount(progress[1])}`}
          />
        )}
      </div>
      {unlocked && date && <Badge>{date}</Badge>}
    </div>
  )
}
