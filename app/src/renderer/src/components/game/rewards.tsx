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

export function MasteryBadge({ tier, label }: { tier: Tier; label?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-[26px] items-center gap-2 rounded-full bg-stage-200 pr-2.5 pl-1 text-[12px] font-semibold',
        tier === 'none' ? 'text-ink-muted' : 'text-ink',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-[18px] rounded-full',
          tier === 'none'
            ? 'shadow-[inset_0_0_0_1.5px_var(--color-line-control)]'
            : 'bg-(--tier) shadow-[inset_0_0_0_3px_color-mix(in_oklab,var(--tier)_55%,var(--color-stage-0))]',
        )}
        style={tier === 'none' ? undefined : ({ '--tier': TIER_COLOR[tier] } as React.CSSProperties)}
      />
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

const fmt = new Intl.NumberFormat('en-US')

export function LevelBar({ level, rank, nextRank, xp, next }: LevelBarProps) {
  return (
    <div className="flex min-w-0 items-center gap-4">
      <div className="min-w-14 text-center font-display text-[52px]/none font-medium text-brass">
        <span className="sr-only">Level </span>
        <span key={level} className="kl-pop inline-block">
          {level}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="font-display text-title font-medium text-ink italic">{rank}</div>
        <ProgressBar value={xp} max={next} />
        <div className="flex justify-between font-mono text-[12px] font-medium text-ink-muted">
          <span>
            <Tick value={xp} format={(n) => fmt.format(Math.round(n))} /> / {fmt.format(next)} XP
          </span>
          {nextRank && <span>Next: {nextRank}</span>}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Streak

export type StreakDay = 'done' | 'frozen' | 'today' | null
const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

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
        className={cn('kl-flicker inline-grid', atRisk && 'opacity-55')}
        title={atRisk ? 'Practise today to keep the streak' : undefined}
      >
        <Icon name="flame" size={34} className="text-brass" />
      </span>
      <div>
        <div className="flex items-baseline gap-2">
          <span key={days} className="kl-pop font-display text-[36px]/none font-medium text-ink">
            {days}
          </span>
          <span className="text-body-sm text-ink-muted">
            {days === 0 ? 'no streak yet' : days === 1 ? 'day in a row' : 'days in a row'}
            {best ? ` · best ${best}` : ''}
          </span>
        </div>
        {week.length > 0 && (
          <div className="mt-1.5 flex gap-[5px]">
            {week.map((d, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: the week is a fixed seven-slot row
                key={i}
                className="flex flex-col items-center gap-[3px] font-mono text-[9px]/[10px] font-medium text-ink-faint"
              >
                <span
                  title={d ?? 'not practised'}
                  className={cn(
                    'size-4 rounded-[4px]',
                    d === 'done' && 'bg-brass',
                    d === 'frozen' && 'bg-[color-mix(in_oklab,var(--color-sky)_60%,var(--color-stage-200))]',
                    d === 'today' && 'bg-stage-300 shadow-[inset_0_0_0_2px_var(--color-ink)]',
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
}

export function AchievementCard({
  title,
  description,
  tier = 'gold',
  icon = 'trophy',
  unlocked,
  progress,
  date,
}: AchievementCardProps) {
  const hidden = !unlocked && !progress
  return (
    <div
      className="flex min-w-0 items-center gap-4 rounded-md border border-line bg-stage-100 p-4"
      style={{ '--tier': TIER_COLOR[tier] } as React.CSSProperties}
    >
      <div
        className={cn(
          'grid size-[52px] shrink-0 place-items-center rounded-full',
          unlocked
            ? 'bg-[radial-gradient(circle_at_50%_35%,color-mix(in_oklab,var(--tier)_22%,var(--color-stage-200)),var(--color-stage-0))] text-(--tier) shadow-[inset_0_0_0_2px_var(--tier),0_0_0_4px_var(--color-stage-100),0_0_0_5px_color-mix(in_oklab,var(--tier)_40%,transparent)]'
            : 'bg-stage-0 text-ink-faint shadow-[inset_0_0_0_1.5px_var(--color-line-control)]',
        )}
      >
        <Icon name={hidden ? 'lock' : icon} size={22} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className={cn('text-[14px]/5 font-semibold', unlocked ? 'text-ink' : 'text-ink-muted')}>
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
            valueText={`${progress[0]} / ${progress[1]}`}
          />
        )}
      </div>
      {unlocked && date && <Badge>{date}</Badge>}
    </div>
  )
}
