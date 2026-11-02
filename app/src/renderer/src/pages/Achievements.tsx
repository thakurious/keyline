import { ACHIEVEMENTS } from '@shared/achievements'
import { AchievementCard } from '@/components/game/rewards'
import type { IconName } from '@/components/ui/Icon'
import { localDate } from '@/lib/dates'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

export function Achievements() {
  const snapshot = useProgress((s) => s.snapshot)
  const goalMinutes = useSettings((s) => s.dailyBudgetMin)
  const ctx = { snapshot, goalMinutes, today: localDate() }
  const earned = ACHIEVEMENTS.filter((a) => snapshot.achievements[a.id])
  const open = ACHIEVEMENTS.filter((a) => !snapshot.achievements[a.id])

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        title="Achievements"
        intro={`${earned.length} of ${ACHIEVEMENTS.length} earned. Most of them reward the same thing the whole course does: clean, careful playing, kept up over time.`}
      />
      {earned.length > 0 && (
        <section className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
          {earned.map((a, i) => (
            <div key={a.id} className="kl-rise" style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}>
              <AchievementCard
                tier={a.tier}
                unlocked
                icon={a.icon as IconName}
                title={a.title}
                description={a.description}
                date={new Date(snapshot.achievements[a.id] ?? '').toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                })}
              />
            </div>
          ))}
        </section>
      )}
      <section className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
        {open.map((a) => {
          const [value, target] = a.progress(ctx)
          return (
            <AchievementCard
              key={a.id}
              tier={a.tier}
              icon={a.icon as IconName}
              title={a.title}
              description={a.description}
              progress={target > 1 ? [Math.min(value, target), target] : undefined}
            />
          )
        })}
      </section>
    </div>
  )
}
