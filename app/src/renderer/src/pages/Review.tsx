import { useNavigate } from '@tanstack/react-router'
import { MasteryBadge } from '@/components/game/rewards'
import { Button } from '@/components/ui/Button'
import { IdleNotes } from '@/components/ui/IdleNotes'
import { Panel } from '@/components/ui/Panel'
import { skillSession } from '@/content/session'
import { dueSkills, skillLabel, specForSkill } from '@/engine/review'
import { useProgress } from '@/stores/progress'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

const MAX_PER_SESSION = 8

function whenDue(iso: string): string {
  const days = Math.round((Date.parse(iso) - Date.now()) / 86_400_000)
  if (days <= 0) return 'later today'
  if (days === 1) return 'tomorrow'
  if (days < 14) return `in ${days} days`
  return `in ${Math.round(days / 7)} weeks`
}

/** Spaced review: skills come back just before they would fade (docs/03 §9.3). */
export function Review() {
  const navigate = useNavigate()
  const snapshot = useProgress((s) => s.snapshot)
  const calibration = useSettings((s) => s.calibration)
  const due = dueSkills(snapshot)
  const upcoming = Object.entries(snapshot.skills)
    .filter(([id, s]) => s.due && Date.parse(s.due) > Date.now() && specForSkill(id))
    .sort(([, a], [, b]) => Date.parse(a.due ?? '') - Date.parse(b.due ?? ''))
    .slice(0, 8)

  const start = () => {
    useSession.getState().start(
      skillSession({
        title: 'Review',
        subtitle: `${Math.min(due.length, MAX_PER_SESSION)} skills due`,
        skills: due.slice(0, MAX_PER_SESSION),
        kind: 'review',
        returnTo: '/review',
      }),
      calibration ? [calibration.low, calibration.high] : [48, 72],
    )
    void navigate({ to: '/play' })
  }

  return (
    <div className="mx-auto flex max-w-[1000px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        title="Review"
        intro="Every skill you play comes back here a little before you would start to forget it. A clean, quick review pushes it further away; a stumble brings it back sooner. Nothing is lost by getting one wrong: that is how the schedule learns what you need."
      />

      {due.length ? (
        <Panel
          eyebrow="Due now"
          title={`${due.length} ${due.length === 1 ? 'skill' : 'skills'} ready for review`}
          actions={
            <Button variant="primary" icon="play" onClick={start}>
              Start review{due.length > MAX_PER_SESSION ? ` (${MAX_PER_SESSION})` : ''}
            </Button>
          }
        >
          {due.map((id) => (
            <div key={id} className="flex items-center gap-3">
              <span className="flex-1">{skillLabel(id)}</span>
              <MasteryBadge tier={snapshot.skills[id]?.tier ?? 'none'} />
            </div>
          ))}
        </Panel>
      ) : (
        <Panel eyebrow="Due now" title="Nothing is due">
          <IdleNotes />
          <p className="m-0 text-ink-muted">
            Everything you have learned is fresh. Carry on with your next mission, and skills will appear here
            as they come due.
          </p>
        </Panel>
      )}

      {upcoming.length > 0 && (
        <Panel eyebrow="Coming up">
          {upcoming.map(([id, s]) => (
            <div key={id} className="flex items-center gap-3">
              <span className="flex-1">{skillLabel(id)}</span>
              <span className="font-mono text-[12px] text-ink-muted">{whenDue(s.due ?? '')}</span>
              <MasteryBadge tier={s.tier ?? 'none'} />
            </div>
          ))}
        </Panel>
      )}
    </div>
  )
}
