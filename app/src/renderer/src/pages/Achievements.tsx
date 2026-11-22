import { ACHIEVEMENTS, type AchievementDef } from '@shared/achievements'
import type { CSSProperties } from 'react'
import { formatCount, TIER_COLOR, TIER_LABEL } from '@/components/game/rewards'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Page } from '@/components/ui/Page'
import { Row, RowList, Section } from '@/components/ui/Panel'
import { ProgressBar } from '@/components/ui/Progress'
import { cn } from '@/lib/cn'
import { formatDay, localDate } from '@/lib/dates'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

/** How many of the unearned ones are shown as the closest goals. */
const CLOSEST = 4

/** The icon in a ring: the tier colour once earned, a quiet outline until then. The tier is also said in words. */
function Medal({ def, earned }: { def: AchievementDef; earned: boolean }) {
  return (
    <span
      className={cn(
        'grid size-10 place-items-center rounded-full border-2',
        earned ? 'border-(--tier) text-(--tier)' : 'border-line-control text-ink-faint',
      )}
      style={{ '--tier': TIER_COLOR[def.tier as keyof typeof TIER_COLOR] } as CSSProperties}
    >
      <Icon name={def.icon as IconName} size={20} />
    </span>
  )
}

export function Achievements() {
  const snapshot = useProgress((s) => s.snapshot)
  const goalMinutes = useSettings((s) => s.dailyBudgetMin)
  const ctx = { snapshot, goalMinutes, today: localDate() }
  const earned = ACHIEVEMENTS.filter((a) => snapshot.achievements[a.id]).sort((a, b) =>
    (snapshot.achievements[b.id] ?? '').localeCompare(snapshot.achievements[a.id] ?? ''),
  )
  // The unearned ones, closest first: those that have begun lead, the rest keep the course's own order.
  const open = ACHIEVEMENTS.filter((a) => !snapshot.achievements[a.id]).map((def) => {
    const [value, target] = def.progress(ctx)
    return {
      def,
      value: Math.min(value, target),
      target,
      fraction: target > 0 ? Math.min(value, target) / target : 0,
    }
  })
  const ranked = open.filter((o) => o.target > 1 && o.fraction > 0).sort((a, b) => b.fraction - a.fraction)
  const closest = ranked.slice(0, CLOSEST)
  const closestIds = new Set(closest.map((o) => o.def.id))
  const rest = open.filter((o) => !closestIds.has(o.def.id))

  const renderOpen = ({ def, value, target }: (typeof open)[number]) => (
    <Row
      key={def.id}
      lead={<Medal def={def} earned={false} />}
      title={
        <>
          {def.title}
          <span className="sr-only">, {TIER_LABEL[def.tier].toLowerCase()}, not earned yet</span>
        </>
      }
      description={def.description}
    >
      {target > 1 && value > 0 && (
        <ProgressBar
          className="mt-1.5 max-w-measure"
          value={value}
          max={target}
          tone="sky"
          showValue
          valueText={`${formatCount(value)} of ${formatCount(target)}`}
        />
      )}
    </Row>
  )

  return (
    <Page width="reading">
      <PageHeader
        title="Achievements"
        intro={`${earned.length} of ${ACHIEVEMENTS.length} earned. Most of them reward what the whole course does: clean, careful playing, kept up over time.`}
      />

      <Section title="Earned">
        {earned.length === 0 ? (
          <p className="m-0 text-body text-ink-muted">
            Nothing earned yet. Finish your first mission and the first one is yours.
          </p>
        ) : (
          <RowList label="Earned achievements">
            {earned.map((a) => (
              <Row
                key={a.id}
                lead={<Medal def={a} earned />}
                title={
                  <>
                    {a.title}
                    <span className="sr-only">, {TIER_LABEL[a.tier].toLowerCase()}, earned</span>
                  </>
                }
                description={a.description}
                trail={
                  <span className="text-body-sm text-ink-muted tabular-nums">
                    {formatDay(snapshot.achievements[a.id])}
                  </span>
                }
              />
            ))}
          </RowList>
        )}
      </Section>

      {closest.length > 0 && (
        <Section title="Closest" description="The ones you have already started, nearest first." divided>
          <RowList label="Closest achievements">{closest.map(renderOpen)}</RowList>
        </Section>
      )}

      {rest.length > 0 && (
        <Section title="Still to earn" divided>
          <RowList label="Achievements still to earn">{rest.map(renderOpen)}</RowList>
        </Section>
      )}
    </Page>
  )
}
