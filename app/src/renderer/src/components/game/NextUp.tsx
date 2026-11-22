import { useNavigate } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { useNextUp } from '@/app/useNextUp'
import { Button } from '@/components/ui/Button'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Popover } from '@/components/ui/Popover'
import { ProgressBar } from '@/components/ui/Progress'
import { type Goal, ratio } from '@/engine/nextUp'
import { cn } from '@/lib/cn'

const KIND_ICON: Record<Goal['kind'], IconName> = {
  mission: 'play',
  instrument: 'piano',
  achievement: 'trophy',
  key: 'map',
  studio: 'volume',
  skin: 'sparkle',
  crown: 'star',
}

/** What the row is, in the player's words. */
const KIND_LABEL: Record<Goal['kind'], string> = {
  mission: 'Mission',
  instrument: 'Instrument',
  achievement: 'Achievement',
  key: 'Key',
  studio: 'Studio',
  skin: 'Keyboard style',
  crown: 'Crown',
}

/** The row's action, named for where it goes (audit S50); a ready goal is collected where it lives. */
const ACTION: Record<Goal['kind'], { go: string; ready: string }> = {
  mission: { go: 'Open the mission', ready: 'Open the mission' },
  instrument: { go: 'See the Orchestra', ready: 'Hear it in the Orchestra' },
  achievement: { go: 'See achievements', ready: 'See achievements' },
  key: { go: 'Open the Key map', ready: 'Claim it on the Key map' },
  studio: { go: 'See the Studio', ready: 'Unlock it in the Studio' },
  skin: { go: 'Open the Wardrobe', ready: 'Wear it in the Wardrobe' },
  crown: { go: 'Open the Skill tree', ready: 'See it on the Skill tree' },
}

function useGo() {
  const navigate = useNavigate()
  return (g: Goal) =>
    void navigate({ to: g.to.to as never, params: g.to.params as never, search: g.to.search as never })
}

function GoalRow({ goal, onGo }: { goal: Goal; onGo: (g: Goal) => void }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-stage-200 text-ink-muted">
        <Icon name={KIND_ICON[goal.kind]} size={16} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-body font-semibold">{goal.title}</span>
          <span className="text-caption text-ink-muted">
            {goal.ready ? `${KIND_LABEL[goal.kind]}, ready` : KIND_LABEL[goal.kind]}
          </span>
        </div>
        <p className="m-0 text-body-sm text-ink-muted">{goal.how}</p>
        <ProgressBar
          value={goal.progress[0]}
          max={goal.progress[1]}
          tone={goal.ready ? 'success' : 'sky'}
          showValue
          valueText={`${goal.progress[0]} / ${goal.progress[1]}`}
        />
        {/* Secondary: the page under it keeps its one brass action (decisions.md 6). */}
        <div>
          <Button size="sm" onClick={() => onGo(goal)}>
            {goal.ready ? ACTION[goal.kind].ready : ACTION[goal.kind].go}
          </Button>
        </div>
      </div>
    </div>
  )
}

/** A small ring with no text in it: how far the nearest goal is. */
function MiniRing({ fraction, ready }: { fraction: number; ready?: boolean }) {
  const size = 26
  const stroke = 4
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="-rotate-90 shrink-0"
      aria-hidden
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--color-stage-300)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={ready ? 'var(--color-success)' : 'var(--color-brass)'}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - fraction)}
        style={{ transition: 'stroke-dashoffset var(--transition-duration-fill) var(--ease-out)' }}
      />
    </svg>
  )
}

/** A small ring in the header showing the nearest goal; opens the next few. */
export function NextUpRing() {
  const goals = useNextUp()
  const go = useGo()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const top = goals[0]

  if (!top) return null
  return (
    <div className="app-no-drag relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`Next up: ${top.title}, ${top.progress[0]} of ${top.progress[1]}`}
        onClick={() => setOpen(!open)}
        className={cn(
          'flex items-center gap-2 rounded-pill border border-line bg-stage-100 py-1 pr-3 pl-1.5 text-body-sm transition-colors duration-control hover:border-line-control',
          top.ready && 'kl-glow border-success/50',
        )}
      >
        <MiniRing fraction={ratio(top)} ready={top.ready} />
        <span className="max-w-44 truncate font-medium">{top.title}</span>
      </button>
      <Popover open={open} onClose={close} label="Next up">
        <h2 className="m-0 text-heading font-semibold">Next up</h2>
        <div className="flex flex-col divide-y divide-line-soft">
          {goals.slice(0, 3).map((g) => (
            <div key={g.id} className="py-3 first:pt-0 last:pb-0">
              <GoalRow
                goal={g}
                onGo={(x) => {
                  setOpen(false)
                  go(x)
                }}
              />
            </div>
          ))}
        </div>
      </Popover>
    </div>
  )
}

/** The nearest goal, as a card at the top of Today. */
export function NextUpCard() {
  const goals = useNextUp()
  const go = useGo()
  const top = goals.find((g) => g.kind !== 'mission') ?? goals[0]
  if (!top) return null
  return (
    <section className="flex flex-col gap-3 rounded-md border border-line bg-stage-100 p-panel">
      <h2 className="m-0 text-heading font-semibold">Next up</h2>
      <GoalRow goal={top} onGo={go} />
    </section>
  )
}
